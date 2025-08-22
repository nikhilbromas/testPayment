// These callback functions are now defined in the HTML file
// to follow MPGS documentation requirements

// Function to show/hide loading indicator
function toggleLoading(show) {
    const loader = document.getElementById('loadingIndicator');
    if (loader) {
        loader.style.display = show ? 'block' : 'none';
    }
}

// Function to create a checkout session
async function createCheckoutSession() {
    try {
        toggleLoading(true);

        // Create checkout session with order details
        const checkoutData = {
            order: {
                amount: 100.00,
                currency: 'USD',
                id: 'order-' + Date.now(),
                description: 'Test order from checkout page'
            }
        };

        // Use our backend proxy for the checkout session
        const checkoutResponse = await fetch('/api/create-checkout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(checkoutData)
        });

        if (!checkoutResponse.ok) {
            const errorData = await checkoutResponse.json();
            throw new Error(errorData.error || 'Failed to create checkout session');
        }

        const checkoutResult = await checkoutResponse.json();
        
        // Configure the Checkout object with the session ID (Step 2 from MPGS docs)
        Checkout.configure({
            session: {
                id: checkoutResult.session.id
            }
        });

        // Store the configured session ID globally
        window.configuredSessionId = checkoutResult.session.id;

        return checkoutResult.session.id;
    } catch (error) {
        console.error('Error creating checkout session:', error);
        throw error;
    } finally {
        toggleLoading(false);
    }
}

// Function to show embedded payment form (Step 3 from MPGS docs)
async function showEmbeddedPayment() {
    try {
        await createCheckoutSession();
        // Use the proper MPGS method for embedded page
        Checkout.showEmbeddedPage('#embedded-payment');
    } catch (error) {
        errorCallback(error);
    }
}

// Function to show payment page in new window (Step 3 from MPGS docs)
async function showPaymentPage() {
    try {
        await createCheckoutSession();
        // Use the proper MPGS method for payment page (Hosted Payment Page)
        Checkout.showPaymentPage();
    } catch (error) {
        errorCallback(error);
    }
}

// Make sure the functions are available in the global scope
window.showEmbeddedPayment = showEmbeddedPayment;
window.showPaymentPage = showPaymentPage;

// Add event listeners when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    const embeddedButton = document.getElementById('embeddedPaymentBtn');
    const paymentButton = document.getElementById('paymentPageBtn');
    
    if (embeddedButton) {
        embeddedButton.addEventListener('click', showEmbeddedPayment);
    }
    if (paymentButton) {
        paymentButton.addEventListener('click', showPaymentPage);
    }
});