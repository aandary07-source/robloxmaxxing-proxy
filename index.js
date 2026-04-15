const express = require('express');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/rap/:userId', async (req, res) => {
    const userId = req.params.userId;
    let totalRAP = 0;
    let cursor = '';
    let keepGoing = true;

    try {
        while (keepGoing) {
            const url = `https://inventory.roblox.com/v1/users/${userId}/assets/collectibles?limit=100${cursor ? `&cursor=${cursor}` : ''}`;
            
            const response = await axios.get(url, {
                headers: {
                    'Cookie': `.ROBLOSECURITY=${process.env.ROBLOX_COOKIE}`,
                    'Accept': 'application/json'
                }
            });

            const data = response.data;

            if (data && data.data) {
                for (const item of data.data) {
                    if (item.recentAveragePrice) {
                        totalRAP += item.recentAveragePrice;
                    }
                }
            }

            if (data.nextPageCursor) {
                cursor = data.nextPageCursor;
            } else {
                keepGoing = false;
            }
        }

        res.json({ rap: totalRAP });
    } catch (error) {
        console.error('Error fetching RAP:', error.message);
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Proxy server running on port ${PORT}`);
});
