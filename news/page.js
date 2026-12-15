//For instantiation
fetch("articleList.json").then(res => res.text()).then(text => {
    let list = [];
    try { list = JSON.parse(text) }
    catch (err) {}

    createList("list", list, (data) => {
        return `view/?article=${data.intName || "noArticle"}`;
    }, "images/news/");
});