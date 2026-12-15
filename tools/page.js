//For instantiation
fetch("toolList.json").then(res => res.text()).then(text => {
    let list = [];
    try { list = JSON.parse(text) }
    catch (err) {}

    createList("list", list, (data) => {
        return data.link || "linky.linkface/not-real.com/why";
    }, "images/tools/");
});