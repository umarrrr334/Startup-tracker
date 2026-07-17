CreateObject("WScript.Shell").Run "cmd.exe /c cd /d D:\startup && set NODE_OPTIONS=--max-old-space-size=512 && npx.cmd next dev", 0, False
