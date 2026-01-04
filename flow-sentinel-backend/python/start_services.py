import subprocess
import sys
import os
import time
import signal

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)

processes = []

def start_service(script_name, port):
    script_path = os.path.join(BASE_DIR, 'models', script_name)
    process = subprocess.Popen([sys.executable, script_path], cwd=BASE_DIR)
    processes.append(process)
    print(f"启动 {script_name} (端口: {port}, PID: {process.pid})")
    return process

def stop_all():
    print("\n正在停止所有服务...")
    for p in processes:
        if p.poll() is None:
            p.terminate()
            try:
                p.wait(timeout=5)
            except subprocess.TimeoutExpired:
                p.kill()
    print("所有服务已停止")
    sys.exit(0)

def main():
    signal.signal(signal.SIGINT, lambda s, f: stop_all())
    signal.signal(signal.SIGTERM, lambda s, f: stop_all())
    
    print("=" * 50)
    print("Flow Sentinel AI 推理服务")
    print("=" * 50)
    
    start_service('lightgbm_model.py', 5001)
    time.sleep(1)
    start_service('dense_cnn_model.py', 5002)
    time.sleep(1)
    start_service('msafen_model.py', 5003)
    
    print("\n" + "=" * 50)
    print("所有服务已启动：")
    print("  - LightGBM:   http://localhost:5001")
    print("  - Dense-CNN:  http://localhost:5002")
    print("  - MSAFEN:     http://localhost:5003")
    print("=" * 50)
    print("按 Ctrl+C 停止所有服务\n")
    
    try:
        while True:
            for p in processes:
                if p.poll() is not None:
                    print(f"警告: 进程 {p.pid} 已退出，退出码: {p.returncode}")
            time.sleep(5)
    except KeyboardInterrupt:
        stop_all()

if __name__ == '__main__':
    main()
