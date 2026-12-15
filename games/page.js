//For instantiation
fetch("gameList.json").then(res => res.text()).then(text => {
    let list = [];
    try { list = JSON.parse(text) }
    catch (err) {}

    createList("list", list, (data) => {
        return `view/?game=${data.intName}`;
    }, "images/games/");
});