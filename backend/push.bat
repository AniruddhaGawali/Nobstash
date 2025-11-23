@echo off
set /p commitMessage="Enter commit message: "
set /p branchName="Enter branch name: (default phase_3_shahbaaz) "

if "%branchName%"=="" set branchName=phase_3_shahbaaz

git add .
git commit -m "%commitMessage%"
git push origin %branchName%
pause
