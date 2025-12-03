// DOM Elements
const rateValue = document.getElementById('rateValue');
const vesAmount = document.getElementById('vesAmount');
const lastUpdate = document.getElementById('lastUpdate');
const refreshBtn = document.getElementById('refreshBtn');
const usdInput = document.getElementById('usdInput');
const vesInput = document.getElementById('vesInput');
const calcRate = document.getElementById('calcRate');
const tabBtns = document.querySelectorAll('.tab-btn');

// Current state
let currentRate = null;
let currentTradeType = 'SELL'; // Default to SELL (Compra)
let rates = {
    SELL: null,
    BUY: null
};
let timestamps = {
    SELL: null,
    BUY: null
};

// Initialize popup
async function init() {
    // Load cached data first
    const data = await loadCachedData();
    if (data) {
        rates.SELL = data.sellRate;
        rates.BUY = data.buyRate;
        timestamps.SELL = data.sellTimestamp;
        timestamps.BUY = data.buyTimestamp;
        displayRate(rates[currentTradeType], timestamps[currentTradeType]);
    }

    // Fetch fresh data for both types
    await fetchBothRates();

    // Setup event listeners
    setupEventListeners();
}

// Load cached data from storage
async function loadCachedData() {
    return new Promise((resolve) => {
        chrome.storage.local.get(['sellRate', 'buyRate', 'sellTimestamp', 'buyTimestamp'], (result) => {
            if (result.sellRate || result.buyRate) {
                resolve({
                    sellRate: result.sellRate,
                    buyRate: result.buyRate,
                    sellTimestamp: result.sellTimestamp,
                    buyTimestamp: result.buyTimestamp
                });
            } else {
                resolve(null);
            }
        });
    });
}

// Fetch both buy and sell rates
async function fetchBothRates() {
    try {
        refreshBtn.classList.add('loading');

        await Promise.all([
            fetchRateByType('SELL'),
            fetchRateByType('BUY')
        ]);

        // Display current tab's rate
        displayRate(rates[currentTradeType], timestamps[currentTradeType]);

    } catch (error) {
        console.error('Error fetching rates:', error);
        showError(error.message);
    } finally {
        refreshBtn.classList.remove('loading');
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

        // Store in memory
        rates[tradeType] = average;
        timestamps[tradeType] = timestamp;

        // Save to storage
        await saveData(tradeType, average, timestamp);

        // Update badge with SELL rate (Compra)
        if (tradeType === 'SELL') {
            updateBadge(average);
        }

    } catch (error) {
        console.error(`Error fetching ${tradeType} rate:`, error);
        throw error;
    }
}

// Save data to storage
async function saveData(tradeType, rate, timestamp) {
    return new Promise((resolve) => {
        const key = tradeType === 'SELL' ? 'sellRate' : 'buyRate';
        const timeKey = tradeType === 'SELL' ? 'sellTimestamp' : 'buyTimestamp';
        chrome.storage.local.set({
            [key]: rate,
            [timeKey]: timestamp
        }, resolve);
    });
}

// Display rate on UI
function displayRate(rate, timestamp) {
    currentRate = rate;

    // Format rate with thousands separator
    const formattedRate = rate.toLocaleString('es-VE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

    rateValue.innerHTML = `<span>${formattedRate}</span>`;
    vesAmount.textContent = formattedRate;
    calcRate.textContent = formattedRate;

    // Format timestamp
    const date = new Date(timestamp);
    const timeString = date.toLocaleTimeString('es-VE', {
        hour: '2-digit',
        minute: '2-digit'
    });
    lastUpdate.textContent = timeString;
}

// Show error message
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error';
    errorDiv.textContent = message;

    const container = document.querySelector('.container');
    container.insertBefore(errorDiv, container.firstChild);

    setTimeout(() => errorDiv.remove(), 5000);
}

// Update badge
function updateBadge(rate) {
    const badgeText = Math.round(rate).toString();
    chrome.action.setBadgeText({ text: badgeText });
    chrome.action.setBadgeBackgroundColor({ color: '#F0B90B' });
}

// Setup event listeners
function setupEventListeners() {
    // Refresh button
    refreshBtn.addEventListener('click', fetchBothRates);

    // Tab buttons
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tradeType = btn.dataset.type;

            // Update active tab
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Update current trade type
            currentTradeType = tradeType;

            // Display rate for selected tab
            if (rates[tradeType]) {
                displayRate(rates[tradeType], timestamps[tradeType]);
            }
        });
    });

    // Calculator - USD input
    usdInput.addEventListener('input', (e) => {
        if (!currentRate) return;

        const usdValue = parseFloat(e.target.value) || 0;
        const vesValue = usdValue * currentRate;

        vesInput.value = vesValue > 0 ? vesValue.toFixed(2) : '';
    });

    // Calculator - VES input
    vesInput.addEventListener('input', (e) => {
        if (!currentRate) return;

        const vesValue = parseFloat(e.target.value) || 0;
        const usdValue = vesValue / currentRate;

        usdInput.value = usdValue > 0 ? usdValue.toFixed(2) : '';
    });
}

// Initialize on load
init();
