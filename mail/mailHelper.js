{
    //Try to get the max length for the email
    let maxEmailLength = 8192;

    const emailInput = document.getElementById("email");
    const subjectInput = document.getElementById("subject");
    const contentInput = document.getElementById("content");
    const sendButton = document.getElementById("send");
    const goodToShowCheck = document.getElementById("goodToShow");
    const lengthLabel = document.getElementById("length");

    //The validation function.
    const validate = () => {
        const contentLength = contentInput.value.length;
        if (
            emailInput.checkValidity() && emailInput.value &&
            subjectInput.value &&
            contentInput.value &&
            contentLength <= maxEmailLength
        ) sendButton.disabled = false;
        else sendButton.disabled = true;
        
        //Set the length label as an indicator. If it is over the max length, do not send.
        lengthLabel.innerText = `${contentLength}/${maxEmailLength}`;
        lengthLabel.style.color = (contentLength <= 0 || contentLength > maxEmailLength) ? "var(--invalid)" : "var(--text-1)";
    }

    //Validate
    validate();

    //And try to get the max length from the server.
    fetch("_email_max_length").then(res => res.text()).then(text => {
        maxEmailLength = Number(text);
        if (isNaN(maxEmailLength)) maxEmailLength = 8192;
        else if (!isFinite(maxEmailLength)) maxEmailLength = 8192;
        else if (maxEmailLength <= 0) maxEmailLength = 8192;

        validate();
    })

    //Now for the fun joke placeholders
    //Just in case we can't get a random email
    const fallback = { "tarimisu@foxmail.com": ["I want to talk about my tail!"] };

    //Try to load the placeholders
    fetch("placeholders.json").then(res => res.text()).then(text => {
        let json = fallback;
        try { json = JSON.parse(text); } catch (error) { json = fallback; }

        const senders = Object.keys(json);
        const sender = senders[Math.floor(Math.random() * senders.length)];
        const subject = json[sender][Math.floor(Math.random() * json[sender].length)];

        emailInput.placeholder = sender,
        subjectInput.placeholder = subject;
    }).catch(() => {
        emailInput.placeholder = Object.keys(fallback)[0],
        subjectInput.placeholder = fallback[emailInput.placeholder];
    });

    fetch("contentPlaceholder.txt").then(res => res.text()).then(text => {
        contentInput.placeholder = text;
    });

    emailInput.oninput = validate;
    subjectInput.oninput = validate;
    contentInput.oninput = validate;

    sendButton.onclick = () => {
        if (!sendButton.disabled) 
            fetch("_email", {
                method: "POST",
                body: JSON.stringify({
                    email: emailInput.value,
                    subject: subjectInput.value,
                    content: contentInput.value,
                    fineToShow: goodToShowCheck.checked
                }),
                headers: {
                    "Content-type": "application/json"
                }
            }).then(res => res.text()).then(text => {
                if (text == "timeout") {
                    emailWarning.style.setProperty("--verification-border", "var(--invalid)")
                    emailWarning.innerText = "Timeout error! Try again later!";
                }
                else {
                    emailWarning.style.setProperty("--verification-border", "var(--light-1)")
                    emailWarning.innerText = "Sent!";
                    subjectInput.value = "";
                    contentInput.value = "";
                    validate();
                }

                emailWarning.style.animation = "none";
                requestAnimationFrame(() => emailWarning.style.animation = "4000ms emailWarning");
            });
    }
}