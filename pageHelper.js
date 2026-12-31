{
    window.OSWEB = {
        timer: 0,
        updates: [],
        addUpdater: (callback) => {
            if (OSWEB.updates.includes(callback)) return;
            OSWEB.updates.push(callback);
        }
    };

    //Loop for updating objects on the page, (Critters, logos, etc)
    let last = Date.now();
    const frame = () => {
        const now = Date.now();
        const delta = Math.min((now - last) / 1000, 1);
        last = now;

        for (let i = 0; i < OSWEB.updates.length; i++) {
            OSWEB.updates[i](delta);
        }

        requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);

    //Get the root of the pageHelper element.
    let elementRoot = document.currentScript.src;
    if (elementRoot) {
        elementRoot = elementRoot.split("/");
        elementRoot.splice(elementRoot.length - 1, 1);
        elementRoot = elementRoot.join("/");        
    }
    else elementRoot = "";

    //Now define our footer
    customElements.define("obvious-footer", class extends HTMLElement {
        connectedCallback() {
            fetch(`${elementRoot}/footer.html`).then(res => res.text()).then(html => {
                this.innerHTML = html.replaceAll("[WEB-ORIGIN]://", `${elementRoot}/`);
            });
        }
    });

    //Load theme list for rotation
    let themeList = [ "light", "dark" ];
    fetch(`${elementRoot}/themes/list.txt`).then(res => res.text()).then(text => {
        themeList = text.split("\n");

        //Holiday specific themes
        const date = new Date(Date.now());

        switch (date.getMonth()) {
            case 9: { themeList.push("hallows"); break; }
            case 11: { themeList.push("kringle"); break; }
        }
    })

    //Now for our theme helper.
    const theme = document.createElement("style");
    document.body.appendChild(theme);

    let currentTheme;
    OSWEB.loadTheme = (themeID) => {
        fetch(`${elementRoot}/themes/${themeID}.css`).then(res => res.text()).then(css => {
            theme.innerHTML = css.replaceAll("[WEB-ORIGIN]://", `${elementRoot}/`);
            
            currentTheme = themeID;
            OSWEB.currentTheme = themeID;
            localStorage.setItem("theme", themeID);
            localStorage.setItem("page-color", getComputedStyle(document.body).getPropertyValue("--background-1"));
            localStorage.setItem("text-color", getComputedStyle(document.body).getPropertyValue("--text-1"));

            updateThemeButtonIcon();
        });
    }

    if (localStorage.getItem("theme")) OSWEB.loadTheme(localStorage.getItem("theme"));
    else OSWEB.loadTheme(
            (
                window.matchMedia !== undefined && 
                window.matchMedia("(prefers-color-scheme: dark)").matches
            ) ?
            "dark" :
            "light"
        );

    //Then the header
    let themeButton;
    let MOTDP;
    const updateThemeButtonIcon = () => {
        if (themeButton) {
            fetch(`${elementRoot}/themes/${localStorage.getItem("theme")}.svg`).then(res => res.text()).then(svg => {
                themeButton.innerHTML = svg;

                //SCALE PROPERLY
                if (themeButton.children.length == 1) {
                    themeButton.children[0].style.width = "100%";
                    themeButton.children[0].style.height = "100%";
                }
            })
        }
    }

    //Fetch the header
    fetch(`${elementRoot}/header.html`).then(res => res.text()).then(html => {
        //Create a doner element and fill it with the header
        const doner = document.createElement("div");
        doner.innerHTML = html.replaceAll("[WEB-ORIGIN]://", `${elementRoot}/`);

        //The add the header to the body
        const header = doner.children[0];
        doner.removeChild(header);
        document.body.appendChild(header);

        //Set MOTD text
        MOTDP = header.getElementsByClassName("headerMOTD")[0];
        fetch(`${elementRoot}/motd.txt`).then(res => res.text()).then(text => {
            const splitMOTD = text.split("\n");

            //Just make 100% sure we don't go OOB
            MOTDP.innerText = splitMOTD[Math.min(Math.floor(Math.random() * splitMOTD.length), splitMOTD.length - 1)];
        });
        
        //Obsolete code from our private WIP webserver
        //fetch("_QOTD").then(res => res.text()).then(text => MOTDP.innerText = text);

        //Remove the doner
        delete doner;

        //Get the header theme button
        themeButton = document.getElementById("headerThemeButton");
        themeButton.onclick = () => {
            const id = themeList.indexOf(localStorage.getItem("theme"));
            OSWEB.loadTheme(themeList[(id + 1) % themeList.length]);
        }
        updateThemeButtonIcon();

        //Then get the home button
        const homeButton = document.getElementById("headerHomeButton");

        //Kill home button if it's useless
        if (location.href == elementRoot || location.href == elementRoot + "/")
            homeButton.parentElement.removeChild(homeButton);
        //Otherwise go home when clicked :D, oh and add a fancy icon
        else {
            fetch(`${elementRoot}/images/home.svg`).then(res => res.text()).then(svg => {
                homeButton.innerHTML = svg;
                if (homeButton.children.length == 1) {
                    homeButton.children[0].style.width = "100%";
                    homeButton.children[0].style.height = "100%";
                }
            });
            
            homeButton.onclick = () => { location.href = elementRoot; }
        }
    });

    //Make loading not flashing
    const smoothLoad = document.createElement("div");

    //We want this to be styled even in absence of a stylesheet
    smoothLoad.style.fontSize = "5vmin";
    smoothLoad.style.position = "fixed";
    smoothLoad.style.top = "0px";
    smoothLoad.style.left = "0px";
    smoothLoad.style.width = "100vw";
    smoothLoad.style.height = "100vh";
    smoothLoad.style.zIndex = "9999";
    smoothLoad.style.lineHeight = "100vh";
    smoothLoad.style.whiteSpace = "pre";
    if (localStorage.getItem("page-color")) {
        //Style it to the current theme
        smoothLoad.style.background = localStorage.getItem("page-color");
        smoothLoad.style.color = localStorage.getItem("text-color");

        document.body.appendChild(smoothLoad);
        window.addEventListener("load", () => {
            smoothLoad.style.animation = "1000ms forwards load-finalize";
        });
    }

    //Override how links work
    window.addEventListener("click", event => {
        const target = event.target || event.currentTarget;
        if (target instanceof HTMLElement && target.tagName.toLowerCase() == "a") {
            //Prevent the intial sendout
            event.preventDefault();
            
            //Then style to pop up
            smoothLoad.style.background = getComputedStyle(document.body).getPropertyValue("--background-1");
            smoothLoad.style.color = getComputedStyle(document.body).getPropertyValue("--text-1");
            smoothLoad.style.animation = "250ms forwards load-begin";
            
            //And then after the animation, load.
            setTimeout(() => {
                smoothLoad.style.animation = "1000ms forwards load-finalize";
                window.location.href = target.href;
            }, 250)
        }
    })

    //Add internal updates
    let MOTDScrollTimer = -50;
    OSWEB.addUpdater((delta) => {
        //Increment timer and get scroll
        OSWEB.timer += delta;
        const { left, top } = document.body.getBoundingClientRect();

        document.body.style.setProperty("--timer", OSWEB.timer);
        document.body.style.setProperty("--scroll-x", -left);
        document.body.style.setProperty("--scroll-y", -top);
        document.body.style.setProperty("--scroll-x-px", `${-left}px`);
        document.body.style.setProperty("--scroll-y-px", `${-top}px`);

        //Add the animation for the loading screen
        const dotCount = Math.floor(Date.now() / 250) % 4;
        smoothLoad.innerText = "Loading" + (".").repeat(dotCount) + (" ").repeat(3 - dotCount);

        //Force theme to update between pages.
        if (currentTheme && currentTheme != localStorage.getItem("theme")) {
            currentTheme = "";
            OSWEB.loadTheme(localStorage.getItem("theme"));
        }

        //Scrolling for the MOTD, mostly because the MOTD can be long
        if (MOTDP) {
            MOTDP.style.transform = "";
            
            const MOTDBounds = MOTDP.getBoundingClientRect();
            if (MOTDBounds.right > window.innerWidth) {
                MOTDP.style.transform = `translate(${((MOTDScrollTimer % 200) - 100) * -1}%, 0%)`;

                MOTDScrollTimer += delta / (MOTDBounds.width / 4000);
            }
            else MOTDScrollTimer = -50;
        }
    });
}