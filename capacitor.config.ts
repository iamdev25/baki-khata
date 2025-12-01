import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'io.ionic.starter',
    appName: 'myApp',
    webDir: 'dist',
    plugins: {
        CapacitorSQLite: {
            iosDatabaseLocation: 'Library/CapacitorDatabase',
            iosIsEncryption: false,
            iosKeychainPrefix: 'com.yourname.accounting',
            androidIsEncryption: false
        }
    }
};

export default config;
