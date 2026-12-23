
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const algorithmSelect = document.getElementById("algorithm");
const keywordField = document.getElementById("keywordField");
const periodField = document.getElementById("periodField");

function updateFields() {
    const selected = algorithmSelect.value;
    keywordField.style.display = selected === "keyword" ? "block" : "none";
    periodField.style.display = selected === "bifid" ? "block" : "none";
}

algorithmSelect.addEventListener("change", updateFields);
updateFields();

// KEYWORD SUBSTITUTION

function generateCipherAlphabet(keyword) {
    let result = "";

    for (let char of (keyword + alphabet).toUpperCase()) {
        if (alphabet.includes(char) && !result.includes(char)) {
            result += char;
        }
    }

    return result;
}

function keywordEncrypt(message, keyword) {
    const cipher = generateCipherAlphabet(keyword);

    return message.replace(/[a-z]/gi, char => {
        const index = alphabet.indexOf(char.toUpperCase());
        const encrypted = cipher[index];

        return char === char.toLowerCase()
            ? encrypted.toLowerCase() : encrypted;
    });
}

function keywordDecrypt(message, keyword) {
    const cipher = generateCipherAlphabet(keyword);

    return message.replace(/[a-z]/gi, char => {
        const index = cipher.indexOf(char.toUpperCase());
        const decrypted = alphabet[index];

        return char === char.toLowerCase()
            ? decrypted.toLowerCase() : decrypted;
    });
}

// BIFID CIPHER

const BIFID_ALPHABET = "ABCDEFGHIKLMNOPQRSTUVWXYZ";
const BIFID_SQUARE = [];

for (let i = 0; i < 25; i += 5) {
    BIFID_SQUARE.push(BIFID_ALPHABET.slice(i, i + 5).split(""));
}

function cleanBifidText(message) {
    let cleaned = "";

    for (const ch of message.toUpperCase().replace(/J/g, "I")) {
        if (BIFID_ALPHABET.includes(ch)) cleaned += ch;
    }

    return cleaned;
}

function findBifidPosition(letter) {
    for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
            if (BIFID_SQUARE[r][c] === letter) {
                return [r + 1, c + 1];
            }
        }
    }
    throw new Error("Invalid Bifid letter.");
}

function getBifidLetter(row, col) {
    if (row < 1 || row > 5 || col < 1 || col > 5) {
        throw new Error("Invalid Bifid position.");
    }
    return BIFID_SQUARE[row - 1][col - 1];
}

function checkBifidPeriod(period) {
    if (!Number.isInteger(period) || period < 1) {
        throw new Error("Period must be a whole number greater than zero.");
    }
}

function bifidEncrypt(message, period) {
    checkBifidPeriod(period);
    const cleaned = cleanBifidText(message);
    let ciphertext = "";

    for (let start = 0; start < cleaned.length; start += period) {
        const block = cleaned.slice(start, start + period);
        const rows = [];
        const cols = [];

        for (const ch of block) {
            const [r, c] = findBifidPosition(ch);
            rows.push(r);
            cols.push(c);
        }

        const numbers = rows.concat(cols);

        for (let i = 0; i < numbers.length; i += 2) {
            ciphertext += getBifidLetter(numbers[i], numbers[i + 1]);
        }
    }

    return ciphertext;
}

function bifidDecrypt(message, period) {
    checkBifidPeriod(period);
    const cleaned = cleanBifidText(message);
    let plaintext = "";

    for (let start = 0; start < cleaned.length; start += period) {
        const block = cleaned.slice(start, start + period);
        const numbers = [];

        for (const ch of block) {
            const [r, c] = findBifidPosition(ch);
            numbers.push(r, c);
        }

        const blockLen = block.length;
        const rows = numbers.slice(0, blockLen);
        const cols = numbers.slice(blockLen);

        for (let i = 0; i < blockLen; i++) {
            plaintext += getBifidLetter(rows[i], cols[i]);
        }
    }

    return plaintext;
}

 // ELGAMAL CIPHER

function elgamalGCD(a, b) {
    while (b !== 0n) {
        let temp = b;
        b = a % b;
        a = temp;
    }
    return a;
}

function elgamalRandomBigInt(min, max) {
    const range = max - min + 1n;
    const bits = range.toString(2).length;
    let rand;

    do {
        let hex = "";

        for (let i = 0; i < Math.ceil(bits / 4); i++) {
            hex += Math.floor(Math.random() * 16).toString(16);
        }

        rand = BigInt("0x" + hex);
    } while (rand >= range);

    return min + rand;
}

function elgamalPower(base, exp, mod) {
    let res = 1n;
    base = base % mod;

    while (exp > 0n) {
        if (exp % 2n === 1n) res = (res * base) % mod;
        base = (base * base) % mod;
        exp = exp / 2n;
    }

    return res;
}

function elgamalGenKey(q) {
    let key = elgamalRandomBigInt(2n, q - 1n);

    while (elgamalGCD(q, key) !== 1n) {
        key = elgamalRandomBigInt(2n, q - 1n);
    }

    return key;
}

function elgamalEncrypt(msg, q, h, g) {
    const k = elgamalGenKey(q);
    const s = elgamalPower(h, k, q);
    const p = elgamalPower(g, k, q);
    const enMsg = [];

    for (let i = 0; i < msg.length; i++) {
        enMsg.push(s * BigInt(msg.charCodeAt(i)));
    }

    return { enMsg, p };
}

function elgamalDecrypt(enMsg, p, key, q) {
    const h = elgamalPower(p, key, q);
    let result = "";

    for (let i = 0; i < enMsg.length; i++) {
        result += String.fromCharCode(Number(enMsg[i] / h));
    }

    return result;
}
let elgamalData = null;

// ENCRYPT BUTTON

document.getElementById("encryptBtn").addEventListener("click", function () {
    const message = document.getElementById("message").value;
    const keyword = document.getElementById("keyword").value.trim();
    const period = Number(document.getElementById("period").value);
    const output = document.getElementById("output");

    if (!message.trim()) {
        alert("Please enter a message.");
        return;
    }

    try {
        if (algorithmSelect.value === "keyword") {
            if (!keyword || !/^[A-Za-z]+$/.test(keyword)) {
                alert("Please enter a valid keyword.");
                return;
            }
            output.value = keywordEncrypt(message, keyword);
        }
        else if (algorithmSelect.value === "bifid") {
            output.value = bifidEncrypt(message, period);
        }
        else if (algorithmSelect.value === "elgamal") {
            const q = elgamalRandomBigInt(10n ** 20n, 10n ** 30n);
            const g = elgamalRandomBigInt(2n, q - 1n);
            const key = elgamalGenKey(q);
            const h = elgamalPower(g, key, q);

            const result = elgamalEncrypt(message, q, h, g);

            elgamalData = {
                encrypted: result.enMsg,
                p: result.p,
                key: key,
                q: q
            };

            output.value = result.enMsg.map(String).join(", ");
        }
    } catch (error) {
        alert(error.message);
    }
});

// DECRYPT BUTTON

document.getElementById("decryptBtn").addEventListener("click", function () {
    const message = document.getElementById("message").value;
    const keyword = document.getElementById("keyword").value.trim();
    const period = Number(document.getElementById("period").value);
    const output = document.getElementById("output");

    if (algorithmSelect.value === "keyword") {
        if (!message.trim() || !keyword || !/^[A-Za-z]+$/.test(keyword)) {
            alert("Please enter ciphertext and a valid keyword.");
            return;
        }
        output.value = keywordDecrypt(message, keyword);
    }
    else if (algorithmSelect.value === "bifid") {
        if (!message.trim()) {
            alert("Please enter ciphertext.");
            return;
        }
        try {
            output.value = bifidDecrypt(message, period);
        } catch (error) {
            alert(error.message);
        }
    }
    else if (algorithmSelect.value === "elgamal") {
        if (!elgamalData) {
            alert("Please encrypt a message first.");
            return;
        }

        output.value = elgamalDecrypt(
            elgamalData.encrypted,
            elgamalData.p,
            elgamalData.key,
            elgamalData.q
        );
    }
});
