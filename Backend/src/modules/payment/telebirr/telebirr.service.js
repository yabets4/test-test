
import axios from 'axios';
import config from './telebirr.config.js';
import tools from './telebirr.utils.js';

// Apply fabric token using appSecret
export async function applyFabricToken() {
    try {
        const response = await axios.post(
            `${config.baseUrl}/payment/v1/token`,
            {
                appSecret: config.appSecret,
            },
            {
                headers: {
                    "Content-Type": "application/json",
                    "X-APP-Key": config.fabricAppId,
                },
            }
        );
        return response.data;
    } catch (error) {
        console.error("Error while applying fabric token:", error.message);
        throw error;
    }
}

// Request Create Order from Telebirr
export async function requestCreateOrder(fabricToken, title, amount) {
    try {
        const reqObject = createRequestObject(title, amount);
        // console.log("Request Object:", reqObject);

        const response = await axios.post(
            `${config.baseUrl}/payment/v1/merchant/preOrder`,
            reqObject,
            {
                headers: {
                    "Content-Type": "application/json",
                    "X-APP-Key": config.fabricAppId,
                    Authorization: fabricToken,
                },
            }
        );
        return response.data;
    } catch (error) {
        console.error("Error while requesting create order:", error.message);
        throw error;
    }
}

function createRequestObject(title, amount) {
    let req = {
        timestamp: tools.createTimeStamp(),
        nonce_str: tools.createNonceStr(),
        method: "payment.preorder",
        version: "1.0",
    };
    let biz = {
        // notify_url: "https://your-domain.com/api/v1/notify", // TODO: Update with real callback URL
        trade_type: "InApp", // Or "H5" / "Web" depending on platform. Keeping "InApp" as per demo.
        appid: config.merchantAppId,
        merch_code: config.merchantCode,
        merch_order_id: createMerchantOrderId(),
        title: title || "Payment",
        total_amount: amount,
        trans_currency: "ETB",
        timeout_express: "120m",
        payee_identifier: config.merchantCode,
        payee_identifier_type: "04",
        payee_type: "5000",
        // redirect_url: "https://your-domain.com/api/v1/notify",
    };
    req.biz_content = biz;
    req.sign = tools.signRequestObject(req);
    req.sign_type = "SHA256WithRSA";
    return req;
}

function createMerchantOrderId() {
    return new Date().getTime() + "";
}

// Prepare the raw string that the frontend/app might need (H5 flow often needs this)
export function createRawRequest(prepayId) {
    let map = {
        appid: config.merchantAppId,
        merch_code: config.merchantCode,
        nonce_str: tools.createNonceStr(),
        prepay_id: prepayId,
        timestamp: tools.createTimeStamp(),
    };
    let sign = tools.signRequestObject(map);
    // order by ascii in array
    let rawRequest = [
        "appid=" + map.appid,
        "merch_code=" + map.merch_code,
        "nonce_str=" + map.nonce_str,
        "prepay_id=" + map.prepay_id,
        "timestamp=" + map.timestamp,
        "sign=" + sign,
        "sign_type=SHA256WithRSA",
    ].join("&");

    return rawRequest;
}

// Orchestrator: Get token -> Create Order -> Return Raw String
export async function createOrder(title, amount) {
    const tokenResult = await applyFabricToken();
    const fabricToken = tokenResult.token;

    const orderResult = await requestCreateOrder(fabricToken, title, amount);
    console.log("Create Order Result:", orderResult);

    if (orderResult.code !== '0' && orderResult.code !== 200 && orderResult.code !== '200') {
        // Telebirr error codes might vary, '0' or '200' usually success
        // If faulty, return as is to let caller handle
    }

    if (!orderResult.biz_content || !orderResult.biz_content.prepay_id) {
        throw new Error(`Failed to get prepay_id. Response: ${JSON.stringify(orderResult)}`);
    }

    const prepayId = orderResult.biz_content.prepay_id;
    const rawRequest = createRawRequest(prepayId);
    return rawRequest;
}

export default {
    createOrder,
    applyFabricToken,
    requestCreateOrder
};
