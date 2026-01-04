import numpy as np
from typing import List, Dict, Any
import math

def calculate_entropy(s: str) -> float:
    if not s:
        return 0.0
    char_counts = {}
    for char in s:
        char_counts[char] = char_counts.get(char, 0) + 1
    length = len(s)
    entropy = 0.0
    for count in char_counts.values():
        p = count / length
        entropy -= p * math.log2(p)
    return min(entropy / 5, 1.0)

def bucketize(value: float, buckets: List[float]) -> float:
    for i in range(len(buckets) - 1):
        if buckets[i] <= value < buckets[i + 1]:
            return i / (len(buckets) - 1)
    return 1.0

def encode_http_method(method: str) -> float:
    method = method.upper() if method else 'GET'
    mapping = {
        'GET': 0.0, 'HEAD': 0.0, 'OPTIONS': 0.0,
        'POST': 0.3,
        'PUT': 0.6, 'PATCH': 0.6,
        'DELETE': 0.8
    }
    return mapping.get(method, 1.0)

def normalize_response_time(time_ms: float) -> float:
    if time_ms < 100:
        return 0.0
    if time_ms < 500:
        return 0.2
    if time_ms < 1000:
        return 0.4
    if time_ms < 2000:
        return 0.6
    if time_ms < 5000:
        return 0.8
    return 1.0

def is_unusual_user_agent(ua: str) -> bool:
    if not ua or len(ua) < 20:
        return True
    suspicious = ['curl/', 'wget/', 'python', 'java/', 'libwww', 'axios/', 'sqlmap', 'nikto', 'nmap', 'masscan']
    ua_lower = ua.lower()
    return any(s in ua_lower for s in suspicious)

def extract_features(data: Dict[str, Any]) -> np.ndarray:
    features = np.zeros(12)
    features[0] = bucketize(data.get('request_frequency', 0), [0, 10, 50, 100, 500])
    features[1] = calculate_entropy(data.get('user_agent', ''))
    features[2] = encode_http_method(data.get('http_method', 'GET'))
    features[3] = 1.0 if data.get('http_status', 200) >= 500 else 0.0
    features[4] = normalize_response_time(data.get('response_time', 0))
    features[5] = min(data.get('request_size', 0) / 10000, 1.0)
    features[6] = min(len(data.get('http_path', '')) / 200, 1.0)
    features[7] = min(data.get('query_param_count', 0) / 20, 1.0)
    features[8] = bucketize(data.get('session_duration', 0), [0, 60, 300, 900, 3600])
    features[9] = bucketize(data.get('request_frequency', 1), [1, 5, 20, 50, 100])
    features[10] = 1.0 if data.get('referer') else 0.0
    features[11] = 1.0 if is_unusual_user_agent(data.get('user_agent')) else 0.0
    return features

def softmax(x: np.ndarray) -> np.ndarray:
    exp_x = np.exp(x - np.max(x))
    return exp_x / exp_x.sum()

def sigmoid(x: float) -> float:
    return 1.0 / (1.0 + np.exp(-x))
