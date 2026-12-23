let hillPaddingCount = 0;
let lastHillCiphertext = "";
function processCaesar(direction) {
    const message = document.getElementById("message").value;
    const key = Number(document.getElementById("key").value);
    const selectedCipher = document.getElementById("cipher-select").value;

    if (selectedCipher !== "caesar") {
        document.getElementById("result").value =
            "This cipher will be added soon!";
        return;
    }

    if (message.trim() === "" || document.getElementById("key").value.trim() === "" || !Number.isInteger(key)) {
        document.getElementById("result").value =
            "Please enter a message and a valid whole-number key.";
        return;
    }

    let result = "";

    for (let char of message) {
        if (char >= "A" && char <= "Z") {
            let code = char.charCodeAt(0) - 65;
            result += String.fromCharCode(
                ((code + direction * key % 26 + 26) % 26) + 65
            );
        } else if (char >= "a" && char <= "z") {
            let code = char.charCodeAt(0) - 97;
            result += String.fromCharCode(
                ((code + direction * key % 26 + 26) % 26) + 97
            );
        } else {
            result += char;
        }
    }

    document.getElementById("result").value = result;
}


function encryptMessage() {
    const cipher = document.getElementById("cipher-select").value;

    if (cipher === "playfair") {
        processPlayfair(1);
    } else if (cipher === "hill") {
        processHill(1);
    } else if (cipher === "caesar") {
        processCaesar(1);
    } else if (cipher === "railfence") {
        processRailFence(1);
    } else if (cipher === "vernam") {
    processVernam(1);
    } else if (cipher === "xor") {
        processXOR(1);
    } else {
        document.getElementById("result").value =
            "This cipher will be added soon!";
    }
}

function decryptMessage() {
    const cipher = document.getElementById("cipher-select").value;

    if (cipher === "playfair") {
        processPlayfair(-1);
    } else if (cipher === "hill") {
        processHill(-1);
    } else if (cipher === "caesar") {
        processCaesar(-1);
    } else if (cipher === "railfence") {
        processRailFence(-1);
    } else if (cipher === "vernam") {
    processVernam(-1);
    } else if (cipher === "xor") {
        processXOR(-1);
    } else {
        document.getElementById("result").value =
            "This cipher will be added soon!";
    }
}
function processRailFence(direction) {
    const message = document.getElementById("message").value;
    const key = Number(document.getElementById("key").value);

    if (message.trim() === "") {
        document.getElementById("result").value =
            "Please enter a message.";
        return;
    }

    if (
        document.getElementById("key").value.trim() === "" ||
        !Number.isInteger(key) ||
        key < 2
    ) {
        document.getElementById("result").value =
            "Please enter a valid number of rails (minimum 2).";
        return;
    }

    let result = "";

    if (direction === 1) {
        let rails = Array.from({ length: key }, () => "");
        let row = 0;
        let down = true;

        for (let char of message) {
            rails[row] += char;

            if (row === 0) {
                down = true;
            } else if (row === key - 1) {
                down = false;
            }

            row += down ? 1 : -1;
        }

        result = rails.join("");

    } else {
        let pattern = [];
        let row = 0;
        let down = true;

        for (let i = 0; i < message.length; i++) {
            pattern.push(row);

            if (row === 0) {
                down = true;
            } else if (row === key - 1) {
                down = false;
            }

            row += down ? 1 : -1;
        }

        let counts = Array(key).fill(0);

        for (let r of pattern) {
            counts[r]++;
        }

        let rails = [];
        let index = 0;

        for (let count of counts) {
            rails.push(message.slice(index, index + count));
            index += count;
        }

        let positions = Array(key).fill(0);

        for (let r of pattern) {
            result += rails[r][positions[r]];
            positions[r]++;
        }
    }

    document.getElementById("result").value = result;
}

function processXOR(direction) {
    const message = document.getElementById("message").value;
    const key = document.getElementById("key").value;

    const resultBox = document.getElementById("result");

    if (message.trim() === "") {
        resultBox.value = "Please enter a message.";
        return;
    }

    if (key.length === 0 || key.trim() === "") {
        resultBox.value = "Please enter an encryption key.";
        return;
    }

    try {
        const encoder = new TextEncoder();
        const keyBytes = encoder.encode(key);

        if (direction === 1) {
            const messageBytes = encoder.encode(message);
            const encryptedBytes = new Uint8Array(messageBytes.length);

            for (let i = 0; i < messageBytes.length; i++) {
                encryptedBytes[i] =
                    messageBytes[i] ^ keyBytes[i % keyBytes.length];
            }

            let binary = "";

            for (let byte of encryptedBytes) {
                binary += String.fromCharCode(byte);
            }

            resultBox.value = btoa(binary);

        } else {
            const binary = atob(message);
            const encryptedBytes = new Uint8Array(binary.length);

            for (let i = 0; i < binary.length; i++) {
                encryptedBytes[i] = binary.charCodeAt(i);
            }

            const decryptedBytes = new Uint8Array(encryptedBytes.length);

            for (let i = 0; i < encryptedBytes.length; i++) {
                decryptedBytes[i] =
                    encryptedBytes[i] ^ keyBytes[i % keyBytes.length];
            }

            const decoder = new TextDecoder("utf-8", { fatal: true });

            resultBox.value = decoder.decode(decryptedBytes);
        }

    } catch (error) {
        resultBox.value =
            "Invalid encrypted input or unable to decode the message.";
    }
}
function processVernam(direction) {
    const message = document.getElementById("message").value;
    const key = document.getElementById("key").value;
    const resultBox = document.getElementById("result");

    if (message.length === 0) {
        resultBox.value = "Please enter a message.";
        return;
    }

    if (key.length === 0) {
        resultBox.value = "Please enter an encryption key.";
        return;
    }

    try {
        const encoder = new TextEncoder();
        const keyBytes = encoder.encode(key);

        if (direction === 1) {
            const messageBytes = encoder.encode(message);

            if (keyBytes.length !== messageBytes.length) {
                resultBox.value =
                    `Key must be exactly ${messageBytes.length} bytes long.`;
                return;
            }

            const encryptedBytes = new Uint8Array(messageBytes.length);

            for (let i = 0; i < messageBytes.length; i++) {
                encryptedBytes[i] = messageBytes[i] ^ keyBytes[i];
            }

            let binary = "";

            for (let byte of encryptedBytes) {
                binary += String.fromCharCode(byte);
            }

            resultBox.value = btoa(binary);

        } else {
            const binary = atob(message);
            const encryptedBytes = new Uint8Array(binary.length);

            for (let i = 0; i < binary.length; i++) {
                encryptedBytes[i] = binary.charCodeAt(i);
            }

            if (keyBytes.length !== encryptedBytes.length) {
                resultBox.value =
                    `Key must be exactly ${encryptedBytes.length} bytes long.`;
                return;
            }

            const decryptedBytes = new Uint8Array(encryptedBytes.length);

            for (let i = 0; i < encryptedBytes.length; i++) {
                decryptedBytes[i] = encryptedBytes[i] ^ keyBytes[i];
            }

            const decoder = new TextDecoder("utf-8", { fatal: true });

            resultBox.value = decoder.decode(decryptedBytes);
        }

    } catch (error) {
        resultBox.value =
            "Invalid encrypted input or unable to decode the message.";
    }
}
function clearFields() {
    document.getElementById("message").value = "";
    document.getElementById("key").value = "";
    document.getElementById("result").value = "";

    const matrixInputs = document.querySelectorAll(
        "#numeric-key-matrix input"
    );

    matrixInputs.forEach(input => {
        input.value = "";
    });

    const clearButton = document.querySelector(".clear-btn");

    clearButton.classList.remove("blink");

    void clearButton.offsetWidth;

    clearButton.classList.add("blink");

    setTimeout(() => {
        clearButton.classList.remove("blink");
    }, 1200);
}

function createPlayfairMatrix(key) {
    key = key.toUpperCase().replace(/J/g, "I");

    let alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ";
    let letters = "";

    for (let char of key + alphabet) {
        if (char >= "A" && char <= "Z" && !letters.includes(char)) {
            letters += char;
        }
    }

    let matrix = [];

    for (let i = 0; i < 5; i++) {
        matrix.push(letters.slice(i * 5, i * 5 + 5).split(""));
    }

    return matrix;
}

function preparePlayfairMessage(message) {
    message = message.toUpperCase()
        .replace(/J/g, "I")
        .replace(/[^A-Z]/g, "");

    let pairs = [];

    for (let i = 0; i < message.length; i++) {
        let first = message[i];
        let second = message[i + 1];

        if (second === first) {
            pairs.push(first + "X");
        } else if (second) {
            pairs.push(first + second);
            i++;
        } else {
            pairs.push(first + "X");
        }
    }

    return pairs;
}

function findPlayfairPosition(matrix, letter) {
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {

            if (matrix[row][col] === letter) {
                return { row, col };
            }

        }
    }

    return null;
}

function encryptPlayfair(message, key) {
    const matrix = createPlayfairMatrix(key);
    const pairs = preparePlayfairMessage(message);

    let result = "";

    for (let pair of pairs) {
        let first = findPlayfairPosition(matrix, pair[0]);
        let second = findPlayfairPosition(matrix, pair[1]);

        if (first.row === second.row) {
            result += matrix[first.row][(first.col + 1) % 5];
            result += matrix[second.row][(second.col + 1) % 5];

        } else if (first.col === second.col) {
            result += matrix[(first.row + 1) % 5][first.col];
            result += matrix[(second.row + 1) % 5][second.col];

        } else {
            result += matrix[first.row][second.col];
            result += matrix[second.row][first.col];
        }
    }

    return result;
}

function decryptPlayfair(message, key) {
    const matrix = createPlayfairMatrix(key);

    message = message.toUpperCase()
        .replace(/J/g, "I")
        .replace(/[^A-Z]/g, "");

    if (message.length % 2 !== 0) {
        throw new Error("Encrypted message must contain an even number of letters.");
    }

    let result = "";

    for (let i = 0; i < message.length; i += 2) {
        let first = findPlayfairPosition(matrix, message[i]);
        let second = findPlayfairPosition(matrix, message[i + 1]);

        if (first.row === second.row) {
            result += matrix[first.row][(first.col + 4) % 5];
            result += matrix[second.row][(second.col + 4) % 5];

        } else if (first.col === second.col) {
            result += matrix[(first.row + 4) % 5][first.col];
            result += matrix[(second.row + 4) % 5][second.col];

        } else {
            result += matrix[first.row][second.col];
            result += matrix[second.row][first.col];
        }
    }

    return result;
}

function processPlayfair(direction) {
    const message = document.getElementById("message").value;
    const key = document.getElementById("key").value;

    if (message.trim() === "" || key.trim() === "") {
        document.getElementById("result").value =
            "Please enter both message and key.";
        return;
    }

    try {
        const result = direction === 1
            ? encryptPlayfair(message, key)
            : decryptPlayfair(message, key);

        document.getElementById("result").value = result;

    } catch (error) {
        document.getElementById("result").value = error.message;
    }
}

function createHillMatrix(key, size) {
    key = key.toUpperCase().replace(/[^A-Z]/g, "");

    if (key.length !== size * size) {
        throw new Error(
            "For a " + size + "x" + size +
            " matrix, enter exactly " + (size * size) +
            " letters as the key."
        );
    }

    let matrix = [];
    let index = 0;

    for (let row = 0; row < size; row++) {
        let currentRow = [];

        for (let col = 0; col < size; col++) {
            currentRow.push(key.charCodeAt(index) - 65);
            index++;
        }

        matrix.push(currentRow);
    }

    return matrix;
}

function prepareHillMessage(message, size) {
    message = message.toUpperCase()
        .replace(/[^A-Z]/g, "");

    if (message.length === 0) {
        throw new Error("Please enter a valid message.");
    }

    hillPaddingCount = (size - (message.length % size)) % size;

    while (message.length % size !== 0) {
        message += "X";
    }

    let numbers = [];

    for (let char of message) {
        numbers.push(char.charCodeAt(0) - 65);
    }

    return numbers;
}

function encryptHill(message, key, size) {
    const matrix = createHillMatrix(key, size);
    const numbers = prepareHillMessage(message, size);

    let result = "";

    for (let i = 0; i < numbers.length; i += size) {
        for (let row = 0; row < size; row++) {
            let sum = 0;

            for (let col = 0; col < size; col++) {
                sum += matrix[row][col] * numbers[i + col];
            }

            result += String.fromCharCode(
                ((sum % 26) + 26) % 26 + 65
            );
        }
    }

    return result;
}

function getModInverse(number) {
    number = ((number % 26) + 26) % 26;

    for (let i = 1; i < 26; i++) {
        if ((number * i) % 26 === 1) {
            return i;
        }
    }

    throw new Error(
        "Invalid key! Matrix determinant must have an inverse modulo 26."
    );
}

function getHillInverseMatrix(matrix, size) {
    let determinant;

    if (size === 2) {
        determinant =
            matrix[0][0] * matrix[1][1] -
            matrix[0][1] * matrix[1][0];

    } else {
        let a = matrix[0][0];
        let b = matrix[0][1];
        let c = matrix[0][2];
        let d = matrix[1][0];
        let e = matrix[1][1];
        let f = matrix[1][2];
        let g = matrix[2][0];
        let h = matrix[2][1];
        let i = matrix[2][2];

        determinant =
            a * (e * i - f * h) -
            b * (d * i - f * g) +
            c * (d * h - e * g);
    }

    const detInverse = getModInverse(determinant);

    let adjugate;

    if (size === 2) {
        adjugate = [
            [matrix[1][1], -matrix[0][1]],
            [-matrix[1][0], matrix[0][0]]
        ];
    } else {
        let a = matrix[0][0];
        let b = matrix[0][1];
        let c = matrix[0][2];
        let d = matrix[1][0];
        let e = matrix[1][1];
        let f = matrix[1][2];
        let g = matrix[2][0];
        let h = matrix[2][1];
        let i = matrix[2][2];

        adjugate = [
            [e*i-f*h, c*h-b*i, b*f-c*e],
            [f*g-d*i, a*i-c*g, c*d-a*f],
            [d*h-e*g, b*g-a*h, a*e-b*d]
        ];
    }

    return adjugate.map(row =>
        row.map(value =>
            ((value * detInverse % 26) + 26) % 26
        )
    );
}

function decryptHill(message, key, size) {
    message = message.toUpperCase()
        .replace(/[^A-Z]/g, "");

    if (message.length === 0) {
        throw new Error("Please enter an encrypted message.");
    }

    if (message.length % size !== 0) {
        throw new Error(
            "Message length must be divisible by matrix size."
        );
    }

    const matrix = createHillMatrix(key, size);
    const inverseMatrix = getHillInverseMatrix(matrix, size);

    let numbers = [];

    for (let char of message) {
        numbers.push(char.charCodeAt(0) - 65);
    }

    let result = "";

    for (let i = 0; i < numbers.length; i += size) {
        for (let row = 0; row < size; row++) {
            let sum = 0;

            for (let col = 0; col < size; col++) {
                sum += inverseMatrix[row][col] * numbers[i + col];
            }

            result += String.fromCharCode(
                ((sum % 26) + 26) % 26 + 65
            );
        }
    }

    return result;
}

function createNumericHillMatrix(size) {
    let matrix = [];

    for (let row = 0; row < size; row++) {
        let currentRow = [];

        for (let col = 0; col < size; col++) {
            const index = row * size + col;
            const input = document.getElementById("hill-number-" + index);

            if (input.value.trim() === "") {
                throw new Error("Please fill all matrix values.");
            }

            const number = Number(input.value);

            if (!Number.isInteger(number) || number < 0 || number > 25) {
                throw new Error("Enter whole numbers between 0 and 25.");
            }

            currentRow.push(number);
        }

        matrix.push(currentRow);
    }

    return matrix;
}

function encryptHillWithMatrix(message, matrix, size) {
    const numbers = prepareHillMessage(message, size);
    let result = "";

    for (let i = 0; i < numbers.length; i += size) {
        for (let row = 0; row < size; row++) {
            let sum = 0;

            for (let col = 0; col < size; col++) {
                sum += matrix[row][col] * numbers[i + col];
            }

            result += String.fromCharCode(
                ((sum % 26) + 26) % 26 + 65
            );
        }
    }

    return result;
}

function decryptHillWithMatrix(message, matrix, size) {
    const inverseMatrix = getHillInverseMatrix(matrix, size);

    message = message.toUpperCase().replace(/[^A-Z]/g, "");

    if (message.length === 0) {
        throw new Error("Please enter an encrypted message.");
    }

    if (message.length % size !== 0) {
        throw new Error("Message length must be divisible by matrix size.");
    }

    let numbers = [];

    for (let char of message) {
        numbers.push(char.charCodeAt(0) - 65);
    }

    let result = "";

    for (let i = 0; i < numbers.length; i += size) {
        for (let row = 0; row < size; row++) {
            let sum = 0;

            for (let col = 0; col < size; col++) {
                sum += inverseMatrix[row][col] * numbers[i + col];
            }

            result += String.fromCharCode(
                ((sum % 26) + 26) % 26 + 65
            );
        }
    }

    return result;
}

function processHill(direction) {
    const message = document.getElementById("message").value;
    const keyType = document.getElementById("key-type").value;
    const size = Number(document.getElementById("hill-size").value);

    if (message.trim() === "") {
        document.getElementById("result").value =
            "Please enter a message.";
        return;
    }

    try {
        let result;

        if (keyType === "numeric") {
            const matrix = createNumericHillMatrix(size);

            result = direction === 1
                ? encryptHillWithMatrix(message, matrix, size)
                : decryptHillWithMatrix(message, matrix, size);

        } else {
            const key = document.getElementById("key").value;

            if (key.trim() === "") {
                throw new Error("Please enter an alphabetic key.");
            }

            result = direction === 1
                ? encryptHill(message, key, size)
                : decryptHill(message, key, size);
        }

       if (direction === 1) {
    lastHillCiphertext = result;
} else {
    const enteredMessage = message.toUpperCase()
        .replace(/[^A-Z]/g, "");

    if (enteredMessage === lastHillCiphertext) {
        result = result.slice(0, result.length - hillPaddingCount);
    }
}

document.getElementById("result").value = result;

    } catch (error) {
        document.getElementById("result").value = error.message;
    }
}
function updateHillKeyInputs() {
    const cipher = document.getElementById("cipher-select").value;
    const size = Number(document.getElementById("hill-size").value);
    const keyType = document.getElementById("key-type").value;

    const hillControls = document.getElementById("hill-controls");
    const keyGroup = document.getElementById("key-group");
    const messageGroup = document.getElementById("message-group");

    const numericContainer = document.getElementById("numeric-key-container");
    const matrixContainer = document.getElementById("numeric-key-matrix");

    const keyInput = document.getElementById("key");

    if (cipher === "hill") {

        hillControls.style.display = "block";

        if (keyType === "numeric") {

            keyGroup.style.display = "none";
            numericContainer.style.display = "block";

            if (matrixContainer.children.length !== size * size) {

                matrixContainer.innerHTML = "";

                matrixContainer.style.gridTemplateColumns =
                    `repeat(${size}, 1fr)`;

                for (let i = 0; i < size * size; i++) {
                    const input = document.createElement("input");

                    input.type = "number";
                    input.min = "0";
                    input.max = "25";
                    input.placeholder = "0–25";
                    input.id = "hill-number-" + i;

                    matrixContainer.appendChild(input);
                }
            }

        } else {

            numericContainer.style.display = "none";
            keyGroup.style.display = "block";

            document.querySelector(".lab-box").insertBefore(
                keyGroup,
                messageGroup
            );
        }

    } else {

        hillControls.style.display = "none";
        numericContainer.style.display = "none";

        keyGroup.style.display = "block";

        document.querySelector(".lab-box").insertBefore(
            keyGroup,
            messageGroup.nextSibling
        );
    }
}

document.getElementById("key-type").addEventListener(
    "change",
    updateHillKeyInputs
);

document.getElementById("hill-size").addEventListener(
    "change",
    updateHillKeyInputs
);

document.getElementById("cipher-select").addEventListener(
    "change",
    updateHillKeyInputs
);

updateHillKeyInputs();
document.querySelectorAll(".cipher-card details").forEach(details => {

    details.addEventListener("toggle", function () {

        if (this.open) {

            document.querySelectorAll(".cipher-card details").forEach(other => {

                if (other !== this) {
                    other.open = false;
                }

            });

        }

    });

});
// Cipher Knowledge Quiz

const quizQuestions = [
    {
        question: "What does the Caesar Cipher do?",
        answers: [
            "Changes letters to other letters",
            "Deletes letters",
            "Adds numbers",
            "Changes text into pictures"
        ],
        correct: 0
    },
    {
        question: "Which key is used in Caesar Cipher?",
        answers: [
            "A colour",
            "A number",
            "A picture",
            "A symbol only"
        ],
        correct: 1
    },
    {
        question: "Which cipher uses pairs of letters?",
        answers: [
            "Caesar Cipher",
            "Rail Fence Cipher",
            "Playfair Cipher",
            "XOR Cipher"
        ],
        correct: 2
    },
    {
        question: "What does the Hill Cipher use?",
        answers: [
            "Matrix mathematics",
            "Images",
            "Sound",
            "Colours"
        ],
        correct: 0
    },
    {
        question: "What does the Rail Fence Cipher do?",
        answers: [
            "Deletes the message",
            "Rearranges letters",
            "Changes letters into numbers",
            "Adds pictures"
        ],
        correct: 1
    },
    {
        question: "What does XOR use?",
        answers: [
            "Logical operation",
            "Drawing",
            "Sound waves",
            "Colours"
        ],
        correct: 0
    },
    {
        question: "Which cipher can provide perfect secrecy when used correctly?",
        answers: [
            "Caesar Cipher",
            "Rail Fence Cipher",
            "Proper One-Time Pad",
            "Playfair Cipher"
        ],
        correct: 2
    },
    {
        question: "What should happen to a One-Time Pad key?",
        answers: [
            "Use it again and again",
            "Share it publicly",
            "Never reuse it",
            "Delete the message"
        ],
        correct: 2
    },
    {
        question: "What is encryption?",
        answers: [
            "Making a message secret",
            "Deleting a message",
            "Printing a message",
            "Copying a message"
        ],
        correct: 0
    },
    {
        question: "What is decryption?",
        answers: [
            "Creating a password",
            "Returning encrypted text to readable form",
            "Deleting secret information",
            "Changing the font"
        ],
        correct: 1
    }
];
let currentQuestionIndex = 0;
let score = 0;
let answered = false;
function showQuestion() {

    answered = false;

    const questionElement = document.getElementById("question");
    const answerButtons = document.getElementById("answer-buttons");
    const feedback = document.getElementById("quiz-feedback");
    const nextButton = document.getElementById("next-btn");

    const currentQuestion = quizQuestions[currentQuestionIndex];

    questionElement.textContent = currentQuestion.question;

    answerButtons.innerHTML = "";
    feedback.textContent = "";

    nextButton.style.display = "none";

    currentQuestion.answers.forEach((answer, index) => {

        const button = document.createElement("button");

        button.textContent = answer;

        button.onclick = function () {
            checkAnswer(index);
        };

        answerButtons.appendChild(button);

    });

}
function checkAnswer(selectedIndex) {

    if (answered) return;

    answered = true;

    const currentQuestion = quizQuestions[currentQuestionIndex];

    const feedback = document.getElementById("quiz-feedback");
    const answerButtons = document.getElementById("answer-buttons");

    const buttons = answerButtons.querySelectorAll("button");

    buttons.forEach((button, index) => {

        button.disabled = true;

        if (index === currentQuestion.correct) {
            button.style.background = "#22c55e";
            button.style.color = "white";
        }

        if (index === selectedIndex && index !== currentQuestion.correct) {
            button.style.background = "#ef4444";
            button.style.color = "white";
        }

    });

    if (selectedIndex === currentQuestion.correct) {

        score++;

        feedback.textContent = "🎉 Correct! You earned a ⭐ star!";
        showStarCelebration();

    } else {

        feedback.textContent = "😊 Not quite! The correct answer is highlighted in green.";

    }

    document.getElementById("score").textContent = score;
    document.getElementById("star-count").textContent = score;

    document.getElementById("next-btn").style.display = "inline-block";
}
function nextQuestion() {

    currentQuestionIndex++;

    if (currentQuestionIndex < quizQuestions.length) {

        showQuestion();

        const progress = (currentQuestionIndex / quizQuestions.length) * 100;

        document.getElementById("progress-bar").style.width = progress + "%";

    } else {

        showQuizResult();

    }

}
function showQuizResult() {

    const questionElement = document.getElementById("question");
    const answerButtons = document.getElementById("answer-buttons");
    const feedback = document.getElementById("quiz-feedback");
    const nextButton = document.getElementById("next-btn");

    questionElement.textContent = "🏆 Quiz Completed!";

    answerButtons.innerHTML = "";

    nextButton.style.display = "inline-block";
nextButton.textContent = "Play Again";

    document.getElementById("progress-bar").style.width = "100%";

    let reward = "";

    if (score >= 9) {
        reward = "🥇 Gold Champion!";
    } else if (score >= 7) {
        reward = "🥈 Silver Star!";
    } else if (score >= 5) {
        reward = "🥉 Bronze Star!";
    } else {
        reward = "🌟 Keep Practising!";
    }

    feedback.innerHTML =
        "Your Score: " + score + "/10<br>" +
        "⭐ Stars Earned: " + score + "<br><br>" +
        reward + "<br>" +
        "Great effort! Keep learning! 🎉";

}
function startQuiz() {

    currentQuestionIndex = 0;
    score = 0;
    answered = false;

    document.getElementById("score").textContent = "0";
    document.getElementById("star-count").textContent = "0";
    document.getElementById("progress-bar").style.width = "0%";

    document.getElementById("next-btn").textContent = "Next Question";

    showQuestion();

}

document.getElementById("next-btn").addEventListener("click", function () {

   if (this.textContent === "Start Quiz" || this.textContent === "Play Again") {

        startQuiz();

    } else {

        nextQuestion();

    }

});

function showStarCelebration() {

    const container = document.getElementById("star-celebration");

    const stars = ["⭐", "✨", "🌟", "💫"];

    for (let i = 0; i < 12; i++) {

        const star = document.createElement("span");

        star.className = "celebration-star";

        star.textContent = stars[Math.floor(Math.random() * stars.length)];

        star.style.left = Math.random() * 90 + "%";
        star.style.top = Math.random() * 80 + "%";

        container.appendChild(star);

        setTimeout(function () {
            star.remove();
        }, 1500);
    }
}