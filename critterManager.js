{
    //Check for mobile users, since we don't want to interfere with their browsing
    const mobileAgents = [
        "Android",
        "webOS",
        "iPhone",
        "iPad",
        "iPod",
        "BlackBerry",
        "Windows Phone",
    ]
    
    let isMobile = mobileAgents.some((checker) => navigator.userAgent.includes(checker));
    //Chrome OS may sometimes identify as android, add a check
    if (navigator.userAgent.includes("CrOS")) isMobile = false;

    const specialSpawning = [
        //Tarimisu
        () => {
            new critter(`${critterRoot}/images/tarimisu.png`);
        },
        //Double Trouble
        () => {
            new critter(`${critterRoot}/images/tarimisu.png`);
            new critter(`${critterRoot}/images/tarimisu.png`);
        },
        //Artimus
        () => { new critter(`${critterRoot}/images/artimus.png`); },
        //Elvis
        () => { new critter(`${critterRoot}/images/elvis.png`); },
        //Friends
        () => {
            new critter(`${critterRoot}/images/tarimisu.png`);
            new critter(`${critterRoot}/images/artimus.png`);
        },
        //Roommates
        () => {
            new critter(`${critterRoot}/images/tarimisu.png`);
            new critter(`${critterRoot}/images/elvis.png`);
        },
        //Stones
        () => {
            new critter(`${critterRoot}/images/elvis.png`);
            new critter(`${critterRoot}/images/artimus.png`);
        },
        //Friends 3
        () => {
            new critter(`${critterRoot}/images/tarimisu.png`);
            new critter(`${critterRoot}/images/artimus.png`);
            new critter(`${critterRoot}/images/elvis.png`);
        },
        //Felis
        () => {
            new critter(`${critterRoot}/images/felis.png`);
        },
    ];

    //Yay
    let scale = 1;
    let { width, height } = document.body.getBoundingClientRect();
    const mouse = {
        x: 0,
        y: 0,

        movementX: 0,
        movementY: 0,

        heldCount: 0,

        down: false
    }

    window.addEventListener("pointermove", (event) => {
        if (mouse.heldCount > 0) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }

        mouse.x = event.pageX / scale;
        mouse.y = event.pageY / scale;
        
        mouse.movementX = event.movementX / scale;
        mouse.movementY = event.movementY / scale;
    });

    window.addEventListener("pointerup", (event) => mouse.down = false);

    //Make sure you can pick her up.
    window.addEventListener("pointerdown", (event) => mouse.down = true);

    //Now for the little guys themselves.
    window.critters = [];
    window.critter = class {
        //Animation
        animations = {
            idle: {
                framerate: 1,
                frames: [ 0 ]
            },
            walk: {
                framerate: 8,
                frames: [ 0, 1, 0, 2 ]
            },
            turning: {
                framerate: 8,
                frames: [ 3, 4, 5, 6 ],
                ending: true
            },
            held: {
                framerate: 1,
                frames: [ 5 ],
            },
            purring: {
                framerate: 1,
                frames: [ 7, 7, 7 ],
                ending: true
            }
        }

        animation = "walk";
        animationEnded = false;
        frame = 0;
        flipped = false;
        held = false;

        //Positioning
        #x = 0;
        #y = -20;
        z = 0;

        collided = false;

        set x(v) { 
            const [sx, sy] = this.boundingBox;
            this.#x = Math.min(Math.max(sx, v), width - sx);

            this.collided = this.#x != v;
        }
        get x() { return this.#x; }

        set y(v) { 
            const [sx, sy] = this.boundingBox;
            this.#y = Math.min(v, height - sy);

            this.collided = this.#y != v;
        }
        get y() { return this.#y; }
        
        vx = 0;
        vy = 0;
        vz = 0;

        tx = window.innerWidth / 2;
        ty = window.innerHeight / 2;

        rotationVelocity = 0;
        rotation = 0;

        thatOneVariableThatTracksHowManyTimesYouPetThem = 0;
        timeSinceLastPet = 0;

        get boundingBox() {
            return [ this.width || 6.5,
                     this.height|| 8 ];
        }

        setupSprite(sprite, spritesheet) {
            sprite.style.backgroundImage = `url(${spritesheet})`;
            sprite.style.backgroundPosition = "0px 0px";

            sprite.style.width = `${this.width}px`;
            sprite.style.height = `${this.height}px`;

            sprite.style.position = "absolute";

            sprite.style.imageRendering = "pixelated";
            sprite.style.filter = "blur(0px)";
            sprite.style.cursor = "grab";
        }

        constructor(spritesheet, width, height) {
            this.width = width || 13;
            this.height = height || 16;

            this.shadow = document.createElement("div");
            this.setupSprite(this.shadow, spritesheet);

            this.sprite = document.createElement("div");
            this.setupSprite(this.sprite, spritesheet);

            document.body.appendChild(this.sprite);

            this.sprite.addEventListener("pointerdown", (event) => {
                //Stop mobile from getting stuck
                if (!isMobile) {
                    event.preventDefault();
                    event.stopPropagation();

                    this.state = "held";
                    mouse.down = true;

                    mouse.heldCount++;
                }

                if (this.timeSinceLastPet > 1) this.thatOneVariableThatTracksHowManyTimesYouPetThem = 0;

                this.timeSinceLastPet = 0;
                this.thatOneVariableThatTracksHowManyTimesYouPetThem++;

                if (this.thatOneVariableThatTracksHowManyTimesYouPetThem > 10) {
                    this.frame = 0;
                    this.purrTimer = 0;
                    this.ox = this.x;
                    this.animation = "purring";
                    this.state = "purring";
                }
            });

            critters.push(this);
        }

        state = "grounded";
        states = {
            //If we are just walking around;
            "grounded": (delta) => {
                let cx = mouse.x;
                let cy = mouse.y;

                if (isMobile) {
                    cx = (window.innerWidth / scale) - 32;
                    cy = (((window.innerHeight / 2) + scrollY) / scale) - 8;
                }

                let distance = Math.sqrt(
                    Math.pow(this.x - cx, 2) + 
                    Math.pow(this.y - cy, 2)
                );
                
                if (distance >= 30) {
                    //If we are on mobile conglomerate at scroll position, otherwise go to cursor.
                    if (isMobile) {
                        let distanceFromCenter = Math.sqrt(
                            Math.pow(this.tx - cx, 2) + 
                            Math.pow(this.ty - cy, 2)
                        );

                        if (distanceFromCenter > 10) {
                            this.tx = cx;
                            this.ty = cy;
                            
                            this.tx += (Math.random() - 0.5) * 32;
                            this.ty += (Math.random() - 0.5) * 32;
                        }
                    }
                    else {
                        this.tx = cx;
                        this.ty = cy;
                    }
                }

                //Move Tarimisu
                this.rotationVelocity = 0;
                this.rotation = 0;

                const offset = [ this.tx - this.x, this.ty - this.y ];
                distance = Math.sqrt(Math.pow(offset[0], 2) + Math.pow(offset[1], 2));
                if (distance >= 16) {
                    this.x += (offset[0] / distance) * delta * 32;
                    this.y += (offset[1] / distance) * delta * 32;
                    this.animation = "walk";
                }
                else this.animation = "idle";

                if ((this.flipped && offset[0] > 0) || ((!this.flipped) && offset[0] < 0)) { 
                    this.frame = 0;
                    this.animation = "turning";
                    this.state = "turning";
                    this.flipped = offset[0] < 0;
                }
            },
            "turning": (delta) => {
                this.animation = "turning";
                if (this.animationEnded) this.state = "grounded";
            },
            "purring": (delta) => {
                this.purrTimer += delta;

                this.rotation *= Math.pow(0.9, 30 * delta);
                this.x = this.ox + Math.sin(this.purrTimer * 6) * 2;
                this.animation = "purring";
                if (this.animationEnded) this.state = "grounded";
            },
            //If we are being dragged around the screen;
            "held": (delta) => {
                this.vx *= Math.pow(0.9, 30 * delta);
                this.vy *= Math.pow(0.9, 30 * delta);
                this.vz *= Math.pow(0.9, 30 * delta);
                this.rotationVelocity += ((10 * -this.rotation) - (1 * this.rotationVelocity)) * delta;

                this.x = mouse.x;
                this.y = mouse.y + 6;
                this.z = 0.1;

                this.vx += mouse.movementX * 2;
                this.vy += mouse.movementY * 2;
                this.vz -= mouse.movementY * 2;
                this.rotationVelocity += mouse.movementX * 2;

                this.sprite.cursor = "grabbing";

                this.animation = "held";

                if (!mouse.down) {
                    this.state = "tossed";
                    mouse.heldCount--;
                }
            },
            "tossed": (delta) => {
                this.rotationVelocity += this.vx * delta;

                this.x += this.vx * delta;
                if (this.collided) {
                    this.rotationVelocity /= -1.5;
                    this.vx /= -1.5;
                }
                
                this.y += this.vy * delta;
                if (this.collided) {
                    this.vy /= -1.5;
                }

                this.z += this.vz * delta;
                if (this.z < 0) {
                    this.z = 0;

                    //Slow down
                    this.vx /= 2;
                    this.vy /= 2;
                    this.vz /= -2;
                    this.rotationVelocity /= 2;

                    if (this.vz <= 2) {
                        this.vx = 0;
                        this.vy = 0;
                        this.vz = 0;

                        this.rotationVelocity = 0;
                        this.rotation *= (Math.PI / 180);
                        this.rotation = Math.atan2(Math.sin(this.rotation), Math.cos(this.rotation)) * (180 / Math.PI);
                    
                        this.state = "getUp";
                    }
                    else this.vz += this.vz * delta;
                }
                else this.vz -= 200 * delta;

                this.animation = "held";
            },
            //After being tossed get up.
            "getUp": (delta) => {
                this.rotation *= Math.pow(0.9, 30 * delta);
                this.animation = "held";
                if (Math.abs(this.rotation) < 10) {
                    this.rotation = 0;
                    this.state = "grounded";
                }
            }
        }

        update(delta) {
            //Run the state data and reset the cursor state
            this.sprite.cursor = "grab";
            if (this.states[this.state]) this.states[this.state](delta);

            //Apply rotational stuff;
            this.rotation += this.rotationVelocity * delta;

            //Animate
            const playing = this.animations[this.animation];

            this.animationEnded = false;
            this.frame += playing.framerate * delta;
            if (playing.ending && this.frame >= playing.frames.length) {
                this.frame = playing.frames.length;
                this.animationEnded = true;
            }
            else this.frame = this.frame % playing.frames.length;

            //Position the sprite
            this.sprite.style.left = `${this.x * scale}px`;
            this.sprite.style.top = `${(this.y - this.z) * scale}px`;
            this.sprite.style.backgroundPosition = `${-playing.frames[Math.min(playing.frames.length - 1, Math.floor(this.frame))] * this.width}px 0px`;
            this.sprite.style.transform = `translate(-50%, -100%) rotate(${this.rotation}deg) translate(0%, 50%) scale(${((this.flipped) ? -1 : 1) * scale}, ${scale})`;
        
            this.timeSinceLastPet += delta;
        }
    };

    let critterRoot = document.currentScript.src;
    if (critterRoot) {
        critterRoot = critterRoot.split("/");
        critterRoot.splice(critterRoot.length - 1, 1);
        critterRoot = critterRoot.join("/");

        if (Math.random() >= 0.5) new critter(`${critterRoot}/images/tarimisu.png`);
        else specialSpawning[Math.floor(Math.random() * specialSpawning.length)]();
    }

    //Movement
    let last = Date.now();
    OSWEB.addUpdater((delta) => {
        //Get the scale
        if (innerWidth > innerHeight) scale = Math.floor(Math.max(600, innerHeight) / 300);
        else scale = Math.floor(Math.max(600, innerWidth) / 300);

        //Get bounds and frame timing;
        const bounds =  document.body.getBoundingClientRect();
        width = bounds.width / scale;
        height = bounds.height / scale;

        for (let i = 0; i < critters.length; i++) {
            critters[i].update(delta);
        }

        /*
            const shadowScale = Math.min( 1, Math.sqrt(current[2] / 10));
            shadow.style.top = `${current[1]}px`;
            shadow.style.backgroundPosition = `-104px 0px`;
            shadow.style.transform = `translate(-50%, -100%) rotate(0deg) scale(${scale * shadowScale}, ${scale * shadowScale})`,
        */
    });
}