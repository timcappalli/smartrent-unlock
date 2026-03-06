export class SmartRentClient {
    constructor({ email, password }) {
        this.email = email;
        this.password = password;
        this.accessToken = null;
        this.refreshToken = null;
        this.expiresAt = 0; // timestamp in seconds
    }

    async authenticate() {
        if (!this.email || !this.password) {
            throw new Error('Email or password not provided.');
        }

        const body = new URLSearchParams({
            email: this.email,
            password: this.password,
        });

        const response = await fetch('https://control.smartrent.com/api/v2/sessions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: body.toString(),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Authentication failed: ${response.status} ${errorText}`);
        }

        const data = await response.json();
        this.accessToken = data.access_token;
        this.refreshToken = data.refresh_token;
        this.expiresAt = data.expires; // timestamp in seconds,e.g. 1772749418
    }

    async refresh() {
        // Just re-authenticate for simplicity, or implement actual refresh using /api/v2/sessions logic if appropriate.
        // The instructions said "Handle the token acquisition and token refresh automatically".
        // Since we don't have a specific refresh endpoint documented, we can just POST to /api/v2/sessions again with email/password.
        // Wait, typically refresh using a refresh token might be to the same endpoint or another. But logging in works perfectly to refresh if needed.
        // Let's implement full post if needed.
        await this.authenticate();
    }

    async getToken() {
        const now = Math.floor(Date.now() / 1000);
        // Add a 60 second buffer
        if (!this.accessToken || now >= this.expiresAt - 60) {
            await this.refresh();
        }
        return this.accessToken;
    }

    async fetchApi(url, options = {}) {
        const token = await this.getToken();
        const headers = {
            ...options.headers,
            'Authorization': `Bearer ${token}`,
        };

        const response = await fetch(url, { ...options, headers });

        // If we get a 401, token might have been revoked prematurely, try once more
        if (response.status === 401) {
            this.accessToken = null; // force refresh
            const newToken = await this.getToken();
            headers['Authorization'] = `Bearer ${newToken}`;
            const retryResponse = await fetch(url, { ...options, headers });

            if (!retryResponse.ok) {
                throw new Error(`API call failed: ${retryResponse.status} ${await retryResponse.text()}`);
            }
            return retryResponse.json();
        }

        if (!response.ok) {
            throw new Error(`API call failed: ${response.status} ${await response.text()}`);
        }

        return response.json();
    }

    async getLockStatus(lockDeviceId) {
        return this.fetchApi(`https://control.smartrent.com/api/v2/devices/${lockDeviceId}`);
    }

    async unlockLock(lockDeviceId) {
        return this.fetchApi(`https://control.smartrent.com/api/v2/devices/${lockDeviceId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                attributes: [
                    {
                        state: "false",
                        name: "locked",
                    },
                ],
            }),
        });
    }

    async lockLock(lockDeviceId) {
        return this.fetchApi(`https://control.smartrent.com/api/v2/devices/${lockDeviceId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                attributes: [
                    {
                        state: "true",
                        name: "locked",
                    },
                ],
            }),
        });
    }
}
