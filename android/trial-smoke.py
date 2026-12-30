"""Interact with the installed trial on a fresh CI emulator only."""
import re
import subprocess
import time
import xml.etree.ElementTree as ET


def adb(*args):
    return subprocess.check_output(["adb", *args], timeout=30)


def find(label, shot):
    for _ in range(10):
        time.sleep(2)
        adb("shell", "uiautomator", "dump", "/sdcard/quiz.xml")
        xml = adb("exec-out", "cat", "/sdcard/quiz.xml")
        with open(shot, "wb") as output:
            output.write(adb("exec-out", "screencap", "-p"))
        for node in ET.fromstring(xml).iter("node"):
            if label in (node.get("text", "") + node.get("content-desc", "")):
                return list(map(int, re.findall(r"\d+", node.get("bounds"))))
    raise RuntimeError("Expected quiz control not visible")


x, y, right, bottom = find("数学", "home.png")
adb("shell", "input", "tap", str((x+right)//2), str((y+bottom)//2))
time.sleep(1)
adb("shell", "input", "tap", str((x+right)//2), str((y+bottom)//2))
find("選択肢", "question.png")
