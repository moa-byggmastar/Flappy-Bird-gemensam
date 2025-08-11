import { GameObjects, Physics, Scene } from "phaser";
import Player from "../entities/player";
import Obstacle from "../entities/obstacle";
import GameOverView from "../ui/game-over-view";

export default class GameScene extends Scene {

    //I TypeScript måste man deklarera "globala" variabler på detta sätt i en class.
    private player?: Player

    //Collision group för obstacles
    private obstacleCollisionGroup?: Physics.Arcade.Group

    //Array som har alla våra obstacles
    private obstacles: Array<Obstacle>

    //Mellanrum mellan våra pipes
    private spaceBetweenObstacles = 400

    private isGameOver = false
    private score = 0

    private scoreText?: GameObjects.Text

    constructor() {
        super({ key: 'game-scene' })

        this.obstacles = []
    }

    preload() {
        //Om man har bilder eller ljudfiler laddas de in här.
    }

    create() {
        this.isGameOver = false
        this.obstacles = []
        this.score = 0

        //Här skapas alla game objects so ska vara synliga i scenen.

        this.player = new Player(this)

        //Skapa en collison group för våra obstacles
        this.obstacleCollisionGroup = this.physics.add.group({
            immovable: true,
            allowGravity: false
        })

        //Lägg till en collision listener så vi vet när player och obstacles kolliderar
        this.physics.add.collider(this.player, this.obstacleCollisionGroup, this.onCollision.bind(this))

        //Spawna 3 obstacles från början
        this.spawnObstacle()
        this.spawnObstacle()
        this.spawnObstacle()

        this.scoreText = this.add.text(20, 20, '0', {
            fontFamily: 'Courier New',
            fontSize: '48px',
            color: '#ffffff',
        }).setOrigin(0, 0).setScrollFactor(0)
    }

    update() {

        //Ifall spelet är slut ska vi inte köra denna update
        if (this.isGameOver) {
            return
        }

        //Här ska man uppdatera alla game objects som hör till scenen.
        this.player!.update()

        if (this.player!.y < 0 || this.player!.y > (this.game.config.height as number)) {
            this.onCollision()
        }

        //Denna rad gör så att kameran följer playerns position
        this.cameras.main.scrollX = this.player!.x - 100

        //Kolla om vår pipe är utanför cameran till vänster
        if (this.obstacles[0].x + this.obstacles[0].width / 2 < this.cameras.main.scrollX) {
            //Ta bort den obstacle som är utanför skärmen (till vänster)
            this.obstacles[0].destroy
            this.obstacles.splice(0, 1)
            //Spawna också en ny pipe längst till höger
            this.spawnObstacle()
        }

        //Ge score åt playern
        if (this.obstacles[0].hasGivenScore == false && this.obstacles[0].x < this.player!.x) {
            this.score++
            this.obstacles[0].hasGivenScore = true
            this.scoreText!.setText(this.score.toString())
        }
    }

    private spawnObstacle() {
        let x = (this.game.config.width as number) + this.spaceBetweenObstacles
        if (this.obstacles.length > 0) {
            x = this.obstacles[this.obstacles.length - 1].x + this.spaceBetweenObstacles
        }

        const obstacle = new Obstacle(this, x, this.obstacleCollisionGroup!)
        this.obstacles.push(obstacle)
    }

    private onCollision() {
        this.isGameOver = true
        this.player!.kill()

        new GameOverView(this, this.score, () => {
            this.scene.restart()
        })
    }
}