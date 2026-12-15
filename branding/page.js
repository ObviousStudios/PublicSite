{
    let lastTheme = "";
    let refreshThemedStuff = false;

    //For quick png-ification
    const offscreenCanvas = document.createElement("canvas");
    const offscreenGL = offscreenCanvas.getContext("2d");

    //Fetch the white logo
    let whiteLogoSVG = "";
    fetch("images/logoWhite.svg").then(res => res.text()).then((text) => { 
        whiteLogoSVG = text;
        refreshThemedStuff = true;
    });

    //Then get the logos
    const themedLogoPNG = document.getElementById("themedLogoPNG");
    const themedLogoSVG = document.getElementById("themedLogoSVG");

    themedLogoSVG.onload = () => {
        offscreenCanvas.width = themedLogoSVG.width;
        offscreenCanvas.height = themedLogoSVG.height;
        
        offscreenGL.clearRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);
        offscreenGL.drawImage(themedLogoSVG, 0, 0);

        themedLogoPNG.src = offscreenCanvas.toDataURL("image/png");
    }

    //Get palette stuff
    const themedPalette = document.getElementById("themedPalette");

    const themeProperties = {
        Background: [ "--background-1", "--background-2", "--background-3"],
        Text: [ "--text-1", "--text-2"],
        Links: [ "--link", "--link-hover", "--link-click", "--link-visited"],
        Invalid: [ "--invalid"],
    }
    const createdThemedPalette = () => {
        const style = getComputedStyle(document.body);
        offscreenCanvas.width = 300;
        offscreenCanvas.height = 176;

        offscreenGL.fillStyle = style.getPropertyValue("--background-2");
        offscreenGL.fillRect(0, 0, 300, 176);

        offscreenGL.fillStyle = style.getPropertyValue("--background-1");
        offscreenGL.fillRect(0, 0, 300, 32);

        //Draw the theme title
        offscreenGL.fillStyle = style.getPropertyValue("--text-1");
        offscreenGL.font = "24px monospace";

        const firstCharacter = OSWEB.currentTheme.charAt(0);
        const themeName = OSWEB.currentTheme.replace(firstCharacter, firstCharacter.toUpperCase());
        offscreenGL.fillText(themeName, 150 - offscreenGL.measureText(themeName).width / 2, 24);

        //Now for the labels
        offscreenGL.font = "20px monospace";

        let offset = 64;
        for (let key in themeProperties) {
            //Set the text colour
            offscreenGL.fillStyle = style.getPropertyValue("--text-1");
            
            //Get width and offset the text
            offscreenGL.fillText(key, 150 - offscreenGL.measureText(key).width, offset);

            //Now the outlines
            offscreenGL.fillRect(152, offset - 17, (themeProperties[key].length * 16) + 4, 20);

            //Now draw the actual colors
            for (colorID in themeProperties[key]) {
                offscreenGL.fillStyle = style.getPropertyValue(themeProperties[key][colorID]) || "#ff00ff";
                offscreenGL.fillRect(154 + colorID * 16, offset - 15, 16, 16);
            }

            offset += 32;
        }

        return offscreenCanvas.toDataURL("image/png");
    }

    OSWEB.addUpdater((delta) => {
        if (OSWEB.currentTheme && OSWEB.currentTheme != lastTheme || refreshThemedStuff) {
            const style = getComputedStyle(document.body);
            themedLogoSVG.src = "data:image/svg+xml," + encodeURIComponent(whiteLogoSVG.replace("#ffffff", style.getPropertyValue("--text-1")));

            lastTheme = OSWEB.currentTheme;
            refreshThemedStuff = false;

            //Current Palette
            themedPalette.src = createdThemedPalette();
        }
    })
}