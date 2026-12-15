{
    //Find the article data
    const searchParameters = new URLSearchParams(location.search);
    if (searchParameters.has("article")) {
        const articleID = searchParameters.get("article");
        const path = `../data/${articleID}`;
        window.imageRoot = path + "/";
        fetch(`${path}/main.md`).then(res => res.text()).then(text => {
            document.getElementById("article").innerHTML = marked.parse(text);
        })
    }
}