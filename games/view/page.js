{
    let crossSVG = "";
    fetch("exitCross.svg").then(res => res.text()).then(text => {
        crossSVG = text;
    });

    const viewScreenshot = (screenshot) => {
        const viewer = document.createElement("div");
        const top = document.createElement("div");
        const close = document.createElement("button");
        const screenshotHolder = document.createElement("div");
        const screenshotImage = document.createElement("img");

        close.innerHTML = crossSVG;

        viewer.className = "screenshot-viewer";
        top.className = "screenshot-top";
        screenshotHolder.className = "screenshot-holder";
        screenshotImage.src = screenshot;

        close.onclick = () => {
            if (viewer.parentElement) {
                viewer.parentElement.removeChild(viewer);
            }

            delete viewer;
        }

        viewer.appendChild(top);
        top.appendChild(close);
        viewer.appendChild(screenshotHolder);
        screenshotHolder.appendChild(screenshotImage);

        document.body.appendChild(viewer);
    }

    //Setup page
    const setupPage = (path, data) => {
        //Set the game name
        document.getElementById("gameName").innerText = data.name;

        const screenshotsSpinny = document.getElementById("screenshots");
        if (data.screenshots) {
            for (let i in data.screenshots) {
                const screenshot = document.createElement("img");
                screenshot.src = `${path}/${data.screenshots[i]}`;

                screenshot.className = "screenshot";
                screenshotsSpinny.appendChild(screenshot);

                screenshot.onclick = () => viewScreenshot(`${path}/${data.screenshots[i]}`);
            }
        }
        
        //Set the release date
        const releaseDate = document.getElementById("releaseDate");
        if (data.released !== false) releaseDate.innerText = `Released : ${data.releaseDate}`;
        else releaseDate.innerText = `Coming : ${data.releaseDate}`;
        
        //Fetch and parse the description
        const description = document.getElementById("description");
        fetch(`${path}/description.md`).then(res => {
            if (res.status == 404) return new Promise((resolve) => resolve("Alex please write description."));
            return res.text();
        }).then(text => {
            description.innerHTML = marked.parse(text);
        })
    }

    //Find the game data
    const searchParameters = new URLSearchParams(location.search);
    if (searchParameters.has("game")) {
        const gameID = searchParameters.get("game");
        const path = `../data/${gameID}`;
        fetch(`${path}/info.json`).then(res => res.text()).then(text => {
            let json = {
                name: "Nothin'",
                releaseDate: "Never",
                released: false,
                screenshots: []
            };

            try { json = JSON.parse(text); }
            catch (error) {}

            if (typeof json != "object") {
                json = {
                    name: "Nothin'",
                    releaseDate: "Never",
                    released: false,
                    screenshots: []
                };
            }

            setupPage(path, json);
        })
    }
}