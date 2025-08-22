const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const PORT = 3005;

// Enable CORS for all routes
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// MPGS Configuration
const MPGS_BASE_URL = 'https://test-mib.mtf.gateway.mastercard.com/api/rest/version/100';
const MERCHANT_ID = 'TESTCRYSTALTRL';
const AUTH_HEADER = 'Basic bWVyY2hhbnQuVEVTVENSWVNUQUxUUkw6ZjAzYTlkZjY3OGU1OGU0MmNiYWM4YjJlNTg4MjgyNzc=';

// Proxy endpoint for creating MPGS sessions (Step 1: Establish a Session)
app.post('/api/create-session', async (req, res) => {
    try {
        // Create a basic session request body according to MPGS docs
        const sessionRequest = {
            session: {
                authenticationLimit: 25
            }
        };

        const sessionResponse = await fetch(`${MPGS_BASE_URL}/merchant/${MERCHANT_ID}/session`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': AUTH_HEADER
            },
            body: JSON.stringify(sessionRequest)
        });

        if (!sessionResponse.ok) {
            const errorText = await sessionResponse.text();
            console.error('MPGS Session API Error:', errorText);
            throw new Error(`Failed to create session: ${sessionResponse.status} ${sessionResponse.statusText}`);
        }

        const sessionData = await sessionResponse.json();
        console.log('Session created successfully:', sessionData.session.id);
        res.json(sessionData);
    } catch (error) {
        console.error('Error creating session:', error);
        res.status(500).json({ error: error.message });
    }
});

// Proxy endpoint for creating checkout sessions (INITIATE_CHECKOUT - Single Step)
app.post('/api/create-checkout', async (req, res) => {
    try {
        const checkoutData = req.body;
        
        console.log('Creating checkout session with data:', JSON.stringify(checkoutData, null, 2));
        
        // Create checkout session using INITIATE_CHECKOUT in a single request
        const initiateCheckoutData = {
            apiOperation: "INITIATE_CHECKOUT",
            checkoutMode: "WEBSITE",
            interaction: {
                operation: "PURCHASE",
                merchant: {
                    name: "JK Enterprises LLC",
                    url: `${req.protocol}://${req.get('host')}`
                },
                returnUrl: `${req.protocol}://${req.get('host')}/checkout-complete.html`
            },
            order: checkoutData.order || {
                amount: 100.00,
                currency: 'USD',
                id: 'order-' + Date.now(),
                description: 'Test order'
            }
        };
        
        // Use INITIATE_CHECKOUT operation to create session and initiate checkout
        const checkoutResponse = await fetch(`${MPGS_BASE_URL}/merchant/${MERCHANT_ID}/session`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': AUTH_HEADER
            },
            body: JSON.stringify(initiateCheckoutData)
        });

        if (!checkoutResponse.ok) {
            const errorText = await checkoutResponse.text();
            console.error('MPGS Checkout API Error:', errorText);
            throw new Error(`Failed to create checkout session: ${checkoutResponse.status} ${checkoutResponse.statusText}`);
        }

        const checkoutResult = await checkoutResponse.json();
        console.log('Checkout session created successfully:', checkoutResult.session.id);
        res.json(checkoutResult);
    } catch (error) {
        console.error('Error creating checkout session:', error);
        res.status(500).json({ error: error.message });
    }
});

// Endpoint to update session with order details (for Hosted Session flow)
app.put('/api/update-session/:sessionId', async (req, res) => {
    try {
        const { sessionId } = req.params;
        const updateData = req.body;
        
        console.log(`Updating session ${sessionId} with data:`, JSON.stringify(updateData, null, 2));
        
        const updateResponse = await fetch(`${MPGS_BASE_URL}/merchant/${MERCHANT_ID}/session/${sessionId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': AUTH_HEADER
            },
            body: JSON.stringify(updateData)
        });

        if (!updateResponse.ok) {
            const errorText = await updateResponse.text();
            console.error('MPGS Update API Error:', errorText);
            throw new Error(`Failed to update session: ${updateResponse.status} ${updateResponse.statusText}`);
        }

        const updateResult = await updateResponse.json();
        console.log('Session updated successfully');
        res.json(updateResult);
    } catch (error) {
        console.error('Error updating session:', error);
        res.status(500).json({ error: error.message });
    }
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Serve test-checkout.html
app.get('/test-checkout', (req, res) => {
    res.sendFile(path.join(__dirname, 'test-checkout.html'));
});

// Serve test-api.html
app.get('/test-api', (req, res) => {
    res.sendFile(path.join(__dirname, 'test-api.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Test checkout page available at http://localhost:${PORT}/test-checkout`);
    console.log(`API test page available at http://localhost:${PORT}/test-api`);
}); 