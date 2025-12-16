@echo off
echo Getting SHA-1 fingerprint for Android debug keystore...
echo.
cd android
if not exist android\app mkdir android\app
cd ..
keytool -list -v -keystore "%USERPROFILE%\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
echo.
echo Copy the SHA1 fingerprint above and add it to your Google Cloud Console OAuth Client.
pause
