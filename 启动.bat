@echo off
setlocal
chcp 65001 >nul
title The Ransom Note - 启动器
cd /d "%~dp0"

echo ================================================
echo    THE RANSOM NOTE - 报纸拼贴勒索信生成器
echo ================================================
echo.

rem 端口 8090 已有服务时，直接打开页面
netstat -ano | findstr /r /c:":8090 .*LISTENING" >nul 2>&1
if not errorlevel 1 (
    echo [提示] 端口 8090 已有服务在运行，直接打开页面。
    start "" "http://127.0.0.1:8090"
    echo.
    echo 服务地址 : http://127.0.0.1:8090
    echo 按任意键关闭本窗口。
    pause >nul
    exit /b 0
)

echo [1/3] 启动本地服务（优先 Python，其次 Node.js）...
start "TheRansomNote-Server" /min cmd /c "py -3 -m http.server 8090 --bind 127.0.0.1 || python -m http.server 8090 --bind 127.0.0.1 || node server.js || (echo 错误: 未找到 Python 或 Node.js & pause)"

echo [2/3] 等待服务就绪（2 秒）...
timeout /t 2 /nobreak >nul

echo [3/3] 打开浏览器...
start "" "http://127.0.0.1:8090"
echo.
echo 服务地址 : http://127.0.0.1:8090
echo 停止服务 : 关闭最小化的 "TheRansomNote-Server" 窗口
echo 按任意键关闭本窗口（不会停止服务）。
pause >nul
