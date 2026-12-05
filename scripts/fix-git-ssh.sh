#!/usr/bin/env bash
# 修复本机 git 推送认证：改用 Windows 自带 OpenSSH（不依赖 MSYS2，绕开 signal pipe 报错）
set -u

SSH_DIR="/c/Users/dou/.ssh"
KEY="$SSH_DIR/id_ed25519"
OPENSSH="/c/Windows/System32/OpenSSH"

echo "== 1. 准备 .ssh 目录 =="
mkdir -p "$SSH_DIR"
chmod 700 "$SSH_DIR"

echo "== 2. 生成 ed25519 密钥（已存在则跳过）=="
if [ ! -f "$KEY" ]; then
  "$OPENSSH/ssh-keygen.exe" -t ed25519 -f "C:/Users/dou/.ssh/id_ed25519" -N "" -C "wunengclown@outlook.com"
else
  echo "已存在: $KEY"
fi

echo "== 3. 写 ~/.ssh/config（github 走 443，适配国内网络）=="
cat > "$SSH_DIR/config" <<'EOF'
Host github.com
  Hostname ssh.github.com
  Port 443
  User git
  StrictHostKeyChecking accept-new
EOF

echo "== 4. 让 git 使用 Windows OpenSSH =="
git config --global core.sshCommand "C:/Windows/System32/OpenSSH/ssh.exe"
git config --global --get core.sshCommand

echo "== 5. remote 改回 SSH 地址 =="
cd "/c/Users/dou/Desktop/2027节能减排"
git remote set-url origin git@github.com:ClownDou/low-carbon-route.git
git remote -v

echo "== 6. 公钥（复制整行到 GitHub → Settings → SSH and GPG keys）=="
cat "$KEY.pub"
