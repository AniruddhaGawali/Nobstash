// utils/refreshJwt.js

const axios = require('axios');
const { getApiHeaders } = require('../apiHeader/apiHeader');

const refreshJwtToken = async () => {

    const headers = await getApiHeaders();
    try {
        const requestToken = await getJwtToken();
        const response = await axios.post(
            `${process.env.API_BASE_URL}/authorize`,
            {
                request_token: requestToken
            },
            {
                headers
            }
        );

        return response.data.access_token;
    } catch (error) {
        console.error('Error refreshing JWT token:', error);
        throw new Error('Could not refresh JWT token');
    }
};

module.exports = refreshJwtToken;
