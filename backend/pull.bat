@echo off
set /p branchName="Enter branch name: (default Final) "

if "%branchName%"=="" set branchName=Final

git pull origin %branchName%
pause