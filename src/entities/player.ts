import { GameObjects, Scene } from "phaser";

export default class Player extends GameObjects.Rectangle {

    //Om man vill deklarera en specifik datatyp för body kan man göra så här
    declare body: Phaser.Physics.Arcade.Body

    private jumpStrength = 400
    private speed = 300

    constructor(scene: Scene) {
        super(
            scene, //scenen som playern hör till
            100, //x position
            300, //y position
            40, //width
            40, //height
            0xffff00 //färg
        )

        //Följande rad lägger till detta game object till scenen och ritas ut på skärmen.
        scene.add.existing(this)

        //Lägg till denna body till phyics "världen".
        scene.physics.add.existing(this)

        //Om spelet inte har startat ska playern vara stilla
        this.body.setAllowGravity(false)

        //Lägg till en eventListener som kallar på jump-funktionen när muspekaren klickas
        this.jump = this.jump.bind(this)
        this.scene.input.on('pointerdown', this.jump)
    }

    public update() {
        if (this.body.allowGravity === false)
            return

        this.body.setVelocityX(this.speed)

        //Räkna ut playerns rotation baserat på playerns hastighet

        const vx = this.body.velocity.x
        const vy = this.body.velocity.y
        const angle = Math.atan2(vy, vx)
        this.setRotation(angle)
    }

    public kill() {
        this.body.setAllowGravity(false)
        this.body.setVelocity(0, 0)
        this.scene.input.off('pointerdown', this.jump)
    }

    private jump() {
        if (this.body.allowGravity === false) {
            this.body.setAllowGravity(true)
        }

        this.body.setVelocityY(-this.jumpStrength)
    }

}