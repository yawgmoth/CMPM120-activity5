import { Bullet } from '../gameobjects/bullet.js';
import { Enemy } from '../gameobjects/enemy.js';

export class Start extends Phaser.Scene {

    constructor() {
        super('Start');
    }

    preload() {
        this.load.image('background', 'assets/bg.png');
        this.load.image('character', 'assets/char.png');
        
        this.load.image('projectile', 'assets/projectile.png');
        this.load.json('spawns', 'data/spawns.json');
 
        // enemy sprites
        this.load.image('barnacle', 'assets/barnacle.png');
        this.load.image('bee', 'assets/bee.png');
        this.load.image('block', 'assets/block.png');
        this.load.image('blue_fish', 'assets/blue_fish.png');
        this.load.image('blue_worm', 'assets/blue_worm.png');
        this.load.image('mean_block', 'assets/enemy.png');
        this.load.image('fly', 'assets/fly.png');
        this.load.image('frog', 'assets/frog.png');
        this.load.image('ladybug', 'assets/ladybug.png');
        this.load.image('mouse', 'assets/mouse.png');
        this.load.image('saw', 'assets/saw.png');
        this.load.image('slime_block', 'assets/slime_block.png');
        this.load.image('slime_fire', 'assets/slime_fire.png');
        this.load.image('snail', 'assets/spike_slime.png');
        this.load.image('yellow_fish', 'assets/yellow_fish.png');
        this.load.image('yellow_worm', 'assets/yellow_worm.png');
        this.load.image("landscape", "assets/tilesheet.png");
            this.load.tilemapTiledJSON('tilemap', 'assets/tilemap.tmj');

        this.load.image("dot", "assets/dot.png");
    }

    makeTilemap(x,y)
    {
        var background = undefined;
        if (this.tilemaps[x+"_" + y]) return;
        this.tilemaps[x+"_" + y] = true;
        x = x*15*32;
        y = y*15*32;
        
        background = this.add.tilemap('tilemap', 32, 32, 15, 15);
       
        var tileset = background.addTilesetImage("landscape", "landscape", 32, 32, 0, 2);
        var bg = background.createLayer("background", tileset, x, y);
        bg.setDepth(0);
        var layer = background.createLayer("obstacles", tileset, x, y);
        layer.setCollisionBetween(1,1767);
        this.physics.add.collider(layer, this.player);
        var paths = background.createLayer("paths", tileset, x, y);
        
        this.paths.add(paths);
        paths.setCollisionBetween(1,1767);
        this.physics.add.existing(paths);
        background.createLayer("decoration", tileset, x, y);
    }

    create() {
        
        
        this.player = this.add.sprite(640, 320, 'character');
        this.player.setScale(0.4, 0.4);
        this.player.setDepth(2);
        this.physics.add.existing(this.player);
        this.enemy_group = this.add.group("enemies");
        this.wave = 1;
        this.wave_label = this.add.text(640, 100, "", { fontSize: '64px', fill: '#FF0000', align: "center" }).setScrollFactor(0);
        this.wave_label.setOrigin(0.5, 0.5);
        this.wave_label.setDepth(10);
        this.description_label = this.add.text(640, 180, "", { fontSize: '32px', fill: '#FF0000', align: "center" }).setScrollFactor(0);
        this.description_label.setOrigin(0.5, 0.5);
        this.description_label.setDepth(10);

        this.tilemaps = {};
        this.paths = this.add.group("paths");

        for (let i = 0; i< 3; i++)
        {
            for (let j = 0; j < 3; ++j)
            {
                this.makeTilemap(i, j);
            }
        }
        
        this.newWave();
        
        this.player.score = 0;
        this.player.hp = 100;
        this.player.level = 1;
        this.player.speed = 100;
        this.player.bullet_speed = 200;
        this.player.last_attack = 0;
        this.player.attack_speed = 3000;
        this.player.attack_angle = 0;
        this.score_label = this.add.text(0, 0, 'Points: ' + this.player.score, { fontSize: '32px', fill: '#000000' }).setScrollFactor(0);
        this.score_label.setDepth(10);
        
        this.last_time = 0;
        this.player_bullets = this.add.group("player_bullets");
        this.enemy_bullets = this.add.group("enemy_bullets");

        this.up = this.input.keyboard.addKey("W", false, true);
        this.down = this.input.keyboard.addKey("S", false, true);
        this.left = this.input.keyboard.addKey("A", false, true);
        this.right = this.input.keyboard.addKey("D", false, true);

        this.cameras.main.startFollow(this.player, true);

        this.cameras.main.setDeadzone(400, 200);

        
    }

    newWave()
    {
        const spawns = this.cache.json.get("spawns");
        let idx = Math.floor(Math.random()*spawns.length);
        const spawn = spawns[idx];
        this.wave_label.text = "BEWARE the " + spawn.name;
        this.description_label.text = spawn.description;
        this.time.delayedCall(5000, () => { this.wave_label.text = "";
                                            this.description_label.text = ""; });
        for (let i = 0; i < spawn.count*(Math.log(this.wave)+1); ++i)
        {
            const dist = 1000 + i*200 + Math.random()*500; 
            const angle = i * 120/spawn.count  + Math.random()*40 - 80;
            idx = Math.floor(Math.random()*spawn.target.length);
            const target = spawn.target[idx];
            const e = new Enemy(this, dist, 0, spawn.sprite, angle, spawn.speed, spawn.attack_rate, spawn.bullet_speed, spawn.damage, this.getTarget(target), this.time.now);
            e.setScale(0.2);
            Phaser.Math.RotateAround(e, this.player.x, this.player.y, Phaser.Math.DegToRad(angle));
            this.enemy_group.add(e);
            this.physics.add.existing(e);
            
        }
    }

    getTarget(name)
    {
        if (name == "player")
        {
            return this.player;
        }
        if (name == "random")
        {
            return {x: this.player.x + Math.random()*this.game.canvas.width, y: this.player.y + Math.random()*this.game.canvas.height - this.game.canvas.height/2};
        }
        if (name == "center")
        {
            return {x: this.player.x + this.game.canvas.width/4, y: this.player.y};
        }
    }

    update(time) {
        let dt = (time - this.last_time)/1000;
        this.last_time = time;
        let attack = false;
        let move = new Phaser.Math.Vector2(0,0);
        if (this.up.isDown) move.y -= 1; 
        if (this.down.isDown) move.y += 1;
        if (this.left.isDown) move.x -= 1;
        if (this.right.isDown) move.x += 1;
        let factor = 1;

        if (move.length() > 0)
        {
            move.normalize();
            this.player.body.velocity.x = move.x*this.player.speed*factor;
            this.player.body.velocity.y = move.y*this.player.speed*factor;
        }
        else
        {
            this.player.body.velocity.x = 0;
            this.player.body.velocity.y = 0;
        }

        let cx = Math.floor(this.cameras.main.scrollX/480);
        let cy = Math.floor(this.cameras.main.scrollY/480);
        for (let i = 0; i < 4; ++i)
            for (let j=0; j < 3; ++j)
                this.makeTilemap(cx+i, cy+j);

        if (this.player.last_attack + this.player.attack_speed < time)
        {
            this.player.last_attack = time;

            for (let i = 0; i < 4; i++)
            {
                let bullet = new Bullet(this, this.player.x, this.player.y, this.player.attack_angle + i*90, this.player.bullet_speed);
                this.player_bullets.add(bullet);
            }
            this.player.attack_angle += 45;
        }
        
        if (this.enemy_group.children.entries.length == 0)
        {
            this.newWave();
            this.wave++;
        }

        
        this.physics.world.overlap(this.player_bullets, this.enemy_group, (b,e) => {e.dot.destroy(true); e.destroy(true); b.destroy(true); this.player.score++; this.checkLevelUp(); });
        this.physics.world.overlap(this.player, this.enemy_bullets, (p,b) => { this.playerTakeDamage(b); });
        this.physics.world.overlap(this.player, this.enemy_group, (p,e) => { e.damage = 10; this.playerTakeDamage(e); })

        this.score_label.text = "Points: " + this.player.score + " Level: " + this.player.level + " HP: " + this.player.hp + " Wave: " + this.wave + " Enemies remaining: " + this.enemy_group.children.entries.length;
    }

    playerTakeDamage(bullet)
    {
        this.player.hp -= bullet.damage; 
        this.player.tint = 0xff0000;
        this.time.delayedCall(500, () => { this.player.tint = 0xffffff; }); 
        bullet.destroy(true); 
        this.checkEndGame();
    }

    checkEndGame()
    {
        if (this.player.hp <= 0)
        {
            this.scene.stop("Start");
            this.scene.start('GameOver');
        }
    }

    checkLevelUp()
    {
        if (this.player.score >= this.player.level*10)
        {
            this.player.level++;
            this.player.attack_speed *= 0.9;
            this.player.speed += 5;
            this.player.bullet_speed += 10;
        }
    }
    
}
