// Background service worker for periodic updates

// Update interval (5 minutes)
const UPDATE_INTERVAL = 5 * 60 * 1000;

// Fetch both buy and sell rates
async function fetchBothRates() {
    try {
        await Promise.all([
            fetchRateByType('SELL'),
            fetchRateByType('BUY')
        ]);

        console.log('Rates updated');

    } catch (error) {
        console.error('Error fetching rates:', error);
    }
}

// Fetch rate by trade type
async function fetchRateByType(tradeType) {
    try {
        const response = await fetch('https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                asset: 'USDT',
                fiat: 'VES',
                merchantCheck: false,
                page: 1,
                payTypes: [],
                publisherType: null,
                rows: 6,
                tradeType: tradeType
            })
        });

        if (!response.ok) {
            throw new Error('Error al obtener datos de Binance');
        }

        const data = await response.json();

        if (!data.data || !data.data.length) {
            throw new Error('No hay anuncios disponibles');
        }

        // Calculate average excluding first ad (positions 2-6)
        const adRates = data.data.slice(1, 6).map(ad => parseFloat(ad.adv.price));
        const average = adRates.reduce((sum, rate) => sum + rate, 0) / adRates.length;

        const timestamp = Date.now();

        // Save to storage
        const key = tradeType === 'SELL' ? 'sellRate' : 'buyRate';
        const timeKey = tradeType === 'SELL' ? 'sellTimestamp' : 'buyTimestamp';
        await chrome.storage.local.set({
            [key]: average,
            [timeKey]: timestamp
        });

        // Update badge with SELL rate (Compra)
        if (tradeType === 'SELL') {
            updateBadge(average);
        }

        console.log(`${tradeType} rate updated:`, average);

    } catch (error) {
        console.error(`Error fetching ${tradeType} rate:`, error);
        throw error;
    }
}

// Update badge
function updateBadge(rate) {
    const badgeText = Math.round(rate).toString();
    chrome.action.setBadgeText({ text: badgeText });
    chrome.action.setBadgeBackgroundColor({ color: '#F0B90B' });
}

// Initialize on install
chrome.runtime.onInstalled.addListener(() => {
    console.log('Extension installed');
    fetchBothRates();
});

// Periodic updates
setInterval(fetchBothRates, UPDATE_INTERVAL);

// Fetch on startup
fetchBothRates();
