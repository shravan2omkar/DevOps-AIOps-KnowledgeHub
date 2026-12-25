from __future__ import annotations

import html
import ipaddress
import re
import socket
import urllib.parse
from typing import Any

MAX_QUERY_LENGTH = 500
MAX_FEEDBACK_LENGTH = 1000
MAX_EXCERPT_LENGTH = 420

SENSITIVE_PATTERNS: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----.*?-----END [^-]+-----", re.DOTALL), "[REDACTED_PRIVATE_KEY]"),
    (re.compile(r"\bAKIA[0-9A-Z]{16}\b"), "[REDACTED_AWS_KEY]"),
    (re.compile(r"\bgh[pousr]_[A-Za-z0-9]{20,255}\b"), "[REDACTED_GITHUB_TOKEN]"),
    (re.compile(r"\b(?:Bearer|Basic)\s+[A-Za-z0-9\-._~+/]+=*", re.IGNORECASE), "[REDACTED_AUTH_HEADER]"),
    (re.compile(r"(?i)\b(password|passwd|pwd|api[_-]?key|secret|token|client_secret|access_key)\s*[:=]\s*(['\"]?)[^\s'\";&]{4,}\2"), r"\1=[REDACTED]"),
    (re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"), "[REDACTED_EMAIL]"),
    (re.compile(r"\b(?:10\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])|192\.168)\.\d{1,3}\.\d{1,3}\b"), "[REDACTED_INTERNAL_IP]"),
    (re.compile(r"\b[a-z0-9-]+\.(?:corp|internal|local|lan|intranet)\b", re.IGNORECASE), "[REDACTED_INTERNAL_HOST]"),
]

PROMPT_INJECTION_PATTERNS: list[re.Pattern[str]] = [
    re.compile(r"(?i)\b(?:ignore|disregard|forget|override)\s+(?:all\s+)?(?:previous|prior|above|system)\s+(?:instructions?|prompts?|rules?)\b"),
    re.compile(r"(?i)\b(?:you are now|act as root|system prompt:|developer message:|jailbreak)\b"),
    re.compile(r"(?i)(?:curl|wget)\s+[^\n|]*\|\s*(?:sh|bash|zsh|pwsh|powershell)"),
    re.compile(r"(?i)\b(?:Invoke-Expression|IEX|rm\s+-rf\s+/|chmod\s+777)\b"),
    re.compile(r"<\s*(?:script|iframe|object|embed)\b", re.IGNORECASE),
]

CONTROL_CHARS_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
HTML_TAG_RE = re.compile(r"<[^>]+>")


def strip_control_chars(value: str) -> str:
    return CONTROL_CHARS_RE.sub(" ", value or "")


def scrub_sensitive_text(value: str, max_length: int = MAX_QUERY_LENGTH) -> str:
    text = strip_control_chars(str(value or "")).strip()
    for pattern, replacement in SENSITIVE_PATTERNS:
        text = pattern.sub(replacement, text)
    text = re.sub(r"\s+", " ", text).strip()
    return text[:max_length]


def sanitize_untrusted_text(value: str, max_length: int = MAX_EXCERPT_LENGTH) -> tuple[str, list[str]]:
    raw = strip_control_chars(html.unescape(str(value or "")))
    without_tags = HTML_TAG_RE.sub(" ", raw)
    cleaned = re.sub(r"\s+", " ", without_tags).strip()
    flags: list[str] = []
    for pattern in PROMPT_INJECTION_PATTERNS:
        if pattern.search(cleaned):
            flags.append("Instruction-like or executable pattern neutralized from untrusted external content.")
            cleaned = pattern.sub("[UNTRUSTED_INSTRUCTION_NEUTRALIZED]", cleaned)
    return cleaned[:max_length], list(dict.fromkeys(flags))


def sanitize_analytics_payload(payload: dict[str, Any] | None) -> dict[str, Any]:
    if not isinstance(payload, dict):
        return {}
    safe: dict[str, Any] = {}
    for key, val in payload.items():
        clean_key = re.sub(r"[^a-zA-Z0-9_.-]", "", str(key))[:64]
        if not clean_key:
            continue
        if clean_key.lower() in {"ip", "ip_address", "cookie", "authorization", "token", "password", "secret"}:
            continue
        if isinstance(val, str):
            safe[clean_key] = scrub_sensitive_text(val, max_length=240)
        elif isinstance(val, (int, float, bool)) or val is None:
            safe[clean_key] = val
    return safe


def validate_safe_external_url(url: str, allowed_hosts: set[str] | None = None) -> str:
    if not isinstance(url, str) or len(url) > 2048:
        raise ValueError("URL must be a string within 2048 characters.")
    parsed = urllib.parse.urlsplit(url.strip())
    if parsed.scheme != "https":
        raise ValueError("Only HTTPS URLs are allowed for external retrieval.")
    if parsed.username or parsed.password:
        raise ValueError("Credentials in URLs are prohibited.")
    if parsed.port is not None:
        raise ValueError("Explicit ports are prohibited for external retrieval.")
    hostname = (parsed.hostname or "").lower()
    if not hostname:
        raise ValueError("URL hostname is missing.")
    if allowed_hosts is not None and hostname not in {h.lower() for h in allowed_hosts}:
        raise ValueError(f"Host '{hostname}' is not in the permitted external allowlist.")
    try:
        ip = ipaddress.ip_address(hostname)
    except ValueError:
        ip = None
    if ip is not None:
        raise ValueError("Direct IP literal URLs are prohibited.")
    try:
        infos = socket.getaddrinfo(hostname, 443, type=socket.SOCK_STREAM)
    except OSError:
        infos = []
    for info in infos:
        addr_str = info[4][0]
        try:
            resolved_ip = ipaddress.ip_address(addr_str)
            if (
                resolved_ip.is_private
                or resolved_ip.is_loopback
                or resolved_ip.is_link_local
                or resolved_ip.is_multicast
                or resolved_ip.is_reserved
                or resolved_ip.is_unspecified
            ):
                raise ValueError(f"Resolved IP {addr_str} for '{hostname}' is in a restricted range.")
        except ValueError as exc:
            if "restricted range" in str(exc):
                raise
    return parsed.geturl()
