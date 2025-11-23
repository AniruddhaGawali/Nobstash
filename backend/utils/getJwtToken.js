// utils/getJwtToken.js

const axios = require('axios');
const refreshJwtToken = require('./refreshJwt');

let jwtToken = null;
let tokenExpiry = null;
let refreshToken = null;

const getJwtToken = async () => {
    if (!jwtToken || new Date() >= tokenExpiry) {
        // If the token is expired or not available, refresh it
        if (refreshToken) {
            try {
                jwtToken = await refreshJwtToken(refreshToken);
                tokenExpiry = new Date(new Date().getTime() + 24 * 60 * 60 * 1000); // 24 hours from now
            } catch (error) {
                console.error('Error refreshing JWT token:', error);
                // If refresh fails, obtain a new token
                const response = await axios.post(
                    `${process.env.API_BASE_URL}/authenticate`,
                    {},
                    {
                        headers: {
                            'x-api-key': process.env.API_KEY,
                            'x-api-version': '1.0' // or the appropriate version
                        }
                    }
                );
                jwtToken = response.data.access_token;
                refreshToken = response.data.refresh_token; // Save the refresh token
                tokenExpiry = new Date(new Date().getTime() + 24 * 60 * 60 * 1000); // 24 hours from now
            }
        } else {
            // Obtain a new token if no refresh token is available
            const response = await axios.post(
                `${process.env.API_BASE_URL}/authenticate`,
                {},
                {
                    headers: {
                        'x-api-key': process.env.API_KEY,
                        'x-api-secret': process.env.API_SECRET,
                        'x-api-version': '1.0' // or the appropriate version
                    }
                }
            );
            jwtToken = response.data.access_token;
            refreshToken = response.data.refresh_token; // Save the refresh token
            tokenExpiry = new Date(new Date().getTime() + 24 * 60 * 60 * 1000); // 24 hours from now
        }
    }

    return jwtToken;
};

module.exports = getJwtToken;
