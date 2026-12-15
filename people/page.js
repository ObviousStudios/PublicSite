{
    const createPersonElement = (person) => {
        const shell = document.createElement("div");
        const container = document.createElement("div");

        const icon = document.createElement("div");
        const info = document.createElement("div");
        const name = document.createElement("h3");
        const description = document.createElement("p");

        shell.style.setProperty("--id", person.id || 0);
        icon.style.setProperty("--image", `url(icons/${person.icon || "placeface.png"}`);

        name.innerText = person.name || "Human Mc Humany";
        description.innerText = person.role || "Human Things";

        shell.className = "person-shell";
        container.className = "person-container";
        icon.className = "person-icon";
        info.className = "person-info";

        info.appendChild(name);
        info.appendChild(description);

        container.appendChild(icon);
        container.appendChild(info);

        shell.appendChild(container);

        return shell;
    }

    fetch("members.json").then(res => res.text()).then(text => {
        let json = {};

        //Shhhh
        try { json = JSON.parse(text); } 
        catch (error) {}

        let num = 0;
        for (let key in json) {
            const element = document.getElementById(key);
            const arr = json[key];

            //Make sure everything is vaild
            if (element && Array.isArray(arr)) {
                //If it is loop through people and create corresponding elements
                for (let id = 0; id < arr.length; id++) {
                    element.appendChild(createPersonElement({...arr[id], id: num}));
                    num++;
                }
            }
        }
    });
}