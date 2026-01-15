# Network Setup for Mobile Doctor App

## API Configuration

The mobile doctor app needs to connect to the backend API server. The API URL is configured in `src/config/env.ts`.

### Default Configuration

- **Development**: `http://localhost:3001` (works with iOS Simulator and Android Emulator)
- **Physical Devices**: You need to use your machine's local IP address

### Setting the API URL

#### Option 1: Environment Variable (Recommended)

Create a `.env` file in the `apps/mobile-doctor-app` directory:

```bash
EXPO_PUBLIC_API_URL=http://localhost:3001
```

For physical devices, use your machine's IP address:

```bash
EXPO_PUBLIC_API_URL=http://192.168.1.X:3001
```

#### Option 2: Modify `src/config/env.ts`

Update the default URL in the config file.

### Finding Your Machine's IP Address

#### macOS/Linux:
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

#### Windows:
```bash
ipconfig
```

Look for the IPv4 address under your active network adapter (usually starts with `192.168.` or `10.`).

### Troubleshooting Network Errors

#### Error: "Network error. Please check your internet connection"

1. **Check if the backend server is running:**
   ```bash
   # From project root
   npm run start:api
   # Or
   cd backend/api && npm run dev
   ```

2. **Verify the server is accessible:**
   - Open `http://localhost:3001/health` in your browser
   - You should see a health check response

3. **For iOS Simulator:**
   - Use `http://localhost:3001`
   - This should work by default

4. **For Android Emulator:**
   - Use `http://10.0.2.2:3001` (Android emulator's special IP for host machine)
   - Or use `http://localhost:3001` if using newer emulator versions

5. **For Physical Devices:**
   - Find your machine's local IP address (see above)
   - Set `EXPO_PUBLIC_API_URL=http://YOUR_IP:3001`
   - Ensure your device and computer are on the same Wi-Fi network
   - Check firewall settings - port 3001 must be accessible

6. **Firewall Issues:**
   - macOS: System Preferences → Security & Privacy → Firewall
   - Windows: Windows Defender Firewall → Allow an app through firewall
   - Allow Node.js or your terminal to accept incoming connections

### Testing the Connection

After setting the API URL, restart the Expo development server:

```bash
# Stop the current server (Ctrl+C)
# Then restart
npx expo start --clear
```

The app will log the API URL on startup in development mode. Check the console/logs to verify it's using the correct URL.

### Common Issues

1. **"Unable to connect to server"**
   - Backend not running → Start the backend server
   - Wrong IP address → Verify and update `EXPO_PUBLIC_API_URL`
   - Firewall blocking → Check firewall settings

2. **"Request timeout"**
   - Server is slow → Check backend logs
   - Network issues → Verify connectivity
   - Increase timeout in `src/services/api/client.ts`

3. **"Connection refused"**
   - Backend not running on port 3001
   - Wrong port number
   - Port already in use

### Backend Server Port

The backend API server runs on port **3001** by default. This is configured in:
- `backend/api/src/server.ts` (Express server)
- Can be changed via `PORT` environment variable

### Production Configuration

For production builds, set the API URL via environment variables during build:

```bash
EXPO_PUBLIC_API_URL=https://api.yourdomain.com npx expo build
```
