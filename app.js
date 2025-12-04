const faucetAddress = "0xFaAA7C709A4b1859ae82e79c11815e117e1d1a80"; // Faucet
const chainWiseToken = "0xa8542748777D7Bb251035273377A9c97B236ABF6"; // ChainWise токен CWS

const faucetABI = [
    { "inputs": [], "name": "claim", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
    { "inputs": [], "name": "amountPerClaim", "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }], "stateMutability": "view", "type": "function" },
    { "inputs": [], "name": "cooldown", "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }], "stateMutability": "view", "type": "function" },
    { "inputs": [], "name": "token", "outputs": [{ "internalType": "address", "name": "", "type": "address" }], "stateMutability": "view", "type": "function" }
];

// Подключение MetaMask
async function connectWallet() {
    if (!window.ethereum) { alert("Установите MetaMask!"); return; }
    try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        document.getElementById("status").innerText = "Кошелек подключен: " + accounts[0];
    } catch (err) { alert("Не удалось подключить кошелек"); }
}

// Добавить BNB Testnet
async function addBnbTestnet() {
    if (!window.ethereum) { alert("Установите MetaMask!"); return; }
    try {
        await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
                chainId: '0x61',
                chainName: 'BNB Smart Chain Testnet',
                nativeCurrency: { name: 'tBNB', symbol: 'tBNB', decimals: 18 },
                rpcUrls: ['https://data-seed-prebsc-1-s1.binance.org:8545/'],
                blockExplorerUrls: ['https://testnet.bscscan.com']
            }]
        });
        alert("BNB Testnet добавлен!");
    } catch (err) { alert("Ошибка добавления BNB Testnet: " + err.message); }
}

// Добавить токен CWS
async function addCwsToken() {
    if (!window.ethereum) { alert("Установите MetaMask!"); return; }
    try {
        const wasAdded = await ethereum.request({
            method: 'wallet_watchAsset',
            params: {
                type: 'ERC20',
                options: {
                    address: chainWiseToken,
                    symbol: 'CWS',
                    decimals: 18,
                    image: 'https://example.com/cws.png'
                }
            }
        });
        if (wasAdded) alert("Токен CWS добавлен!");
        else alert("Токен не добавлен");
    } catch (err) { alert("Ошибка добавления токена: " + err.message); }
}

// Получить токены через Faucet
async function claimTokens() {
    if (!window.ethereum) { alert("Подключите MetaMask!"); return; }
    const accounts = await window.ethereum.request({ method: 'eth_accounts' });
    if (!accounts.length) { alert("Подключите кошелек!"); return; }
    try {
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        if (chainId !== '0x61') { alert("Переключитесь на BNB Testnet!"); return; }

        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner();
        const faucetContract = new ethers.Contract(faucetAddress, faucetABI, signer);

        const tx = await faucetContract.claim();
        await tx.wait();
        document.getElementById("status").innerText = "50 CWS успешно получены!";
    } catch (err) { document.getElementById("status").innerText = "Ошибка: " + err.message; }
}

// Привязка кнопок
document.getElementById("connectButton").onclick = connectWallet;
document.getElementById("addBnbButton").onclick = addBnbTestnet;
document.getElementById("addCwsButton").onclick = addCwsToken;
document.getElementById("claimButton").onclick = claimTokens;
