{
    //Isolate the actual path
    let pageRoot = document.currentScript.src.split("/");
    pageRoot.splice(pageRoot.length - 1, 1);
    pageRoot = pageRoot.join("/") + "/";

    const createListElement = (data, thumbnailPrefix, linkFunction) => {
        const shellDiv = document.createElement("div");
        const containerDiv = document.createElement("a");
        const itemName = document.createElement("p");

        shellDiv.className = "list-item-shell";
        containerDiv.className = "list-item-container";
        itemName.className = "list-item-name";

        //Set the game name
        itemName.innerText = data.name || "item";

        //Try to get the thumbnail for the game.
        shellDiv.style.setProperty("--id", data.id);
        shellDiv.style.setProperty("--image", "var(--background-2)");

        const thumbnailPath = `${pageRoot}${thumbnailPrefix}${data.intName}.png`;
        fetch(thumbnailPath)
        .then((res) => {
            //If we can't just use the unknown thumbnail
            if (res.status != 404) shellDiv.style.setProperty("--image", `url(${thumbnailPath})`);
            else shellDiv.style.setProperty("--image", "url(\"images/unknown.png\")");
        });

        containerDiv.appendChild(itemName);
        shellDiv.appendChild(containerDiv);

        if (typeof linkFunction == "function") {
            containerDiv.href = linkFunction(data);
        }

        return shellDiv;
    };

    window.createList = (element, data, linkFunction, thumbnailPrefix) => {
        thumbnailPrefix = thumbnailPrefix || "";
        if (typeof element == "string") element = document.getElementById(element);
        if (!element) return;

        for (let itemID in data) {
            element.appendChild(createListElement({ ...data[itemID], id:itemID }, thumbnailPrefix, linkFunction))
        }
    }
}