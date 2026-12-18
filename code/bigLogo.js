{
    const logo = document.getElementById("logoBig");
    const logoGL = logo.getContext("2d");
    const TPI = 2 * Math.PI;

    const drawCircle = (x, y, radius) => {
        logoGL.beginPath();
        logoGL.arc(x, y, radius, 0, TPI);
        logoGL.fill();
        logoGL.closePath();
    }

    const drawPath = (radius, distance, offset, length, step, decrease) => {
        length = Math.floor(length);

        for (let i = 0; i<length; i++) {
            const position = offset - (i * step);

            drawCircle(240 + Math.sin(position) * distance, 240 + Math.cos(position) * distance, radius);
            radius /= decrease;
        }
    }

    let timer = 0;
    const logoO = new Image();
    logoO.src = "images/O.svg";
    const OPosition = { x: -240, y: -240, vx: 0, vy: 0 };

    const logoS = new Image();
    logoS.src = "images/S.svg";
    const SPosition = { x: 240, y: 240, vx: 0, vy: 0 };

    const springTo = (position, tx, ty, delta, stiff, drag) => {
        position.x += position.vx * delta;
        position.vx += ((stiff * (tx-position.x)) - (drag * position.vx)) * delta;
        position.y += position.vy * delta;
        position.vy += ((stiff * (ty-position.y)) - (drag * position.vy)) * delta;
    }

    OSWEB.addUpdater((delta) => {
        logoGL.fillStyle = getComputedStyle(document.body).getPropertyValue("--logo-1");
        logoGL.strokeStyle = logoGL.strokeStyle;

        //Move the logo stuff
        springTo(OPosition, 0, 0, delta, 3, 2);
        springTo(SPosition, 48, 28, delta, 3, 2);
        
        logoGL.clearRect(0, 0, logo.width, logo.height);
        
        //Draw the logo but coloured
        //The actual image is the most complicated part, but we just want it to slightly move
        logoGL.translate((logo.width / 2), (logo.height / 2));
        logoGL.rotate(Math.cos(timer * 0.25) * 0.25);
        logoGL.translate(-48, -48);

        //Quick and dirty draw
        logoGL.drawImage(
            logoO, 
            Math.cos(timer / 1.532) * 5 + OPosition.x, Math.sin(timer / 2.5325) * 10 + OPosition.y, 
            96, 96
        );
        logoGL.drawImage(
            logoS, 
            Math.cos(timer / 1.532) * 5 + SPosition.x, Math.sin(timer / 2.5325) * 10 + SPosition.y, 
            96, 96
        );

        //Then move back to canvas origin like nothing happened
        logoGL.translate(48, 48);
        logoGL.rotate(-Math.cos(timer * 0.25) * 0.25);
        logoGL.translate(-(logo.width / 2) , -(logo.height / 2));

        logoGL.globalCompositeOperation = "source-in";
        logoGL.fillRect(0, 0, logo.width, logo.height);

        //Draw the snakes with logo-2
        logoGL.fillStyle = getComputedStyle(document.body).getPropertyValue("--logo-2");

        logoGL.globalCompositeOperation = "source-over"
        drawPath(25, 175, timer / 4,     (Math.abs(Math.sin(timer / 50)) + 0.5) * 75, 0.02, 1.05);
        drawPath(10, 125, 2 + timer / 3, (Math.abs(Math.sin(timer / 50 + 1.0)) + 0.5) * 50, 0.02, 1.05);
        drawPath(5, 210, 2 + timer / 2,  (Math.abs(Math.sin(timer / 50 + 4.0)) + 0.5) * 50, 0.01, 1.05);

        timer += delta;
    });
}