import React, { useEffect, useRef, useState } from 'react'
import './App.css'

const FlappyBird = () => {
  const canvasRef = useRef(null)
  const [gameStarted, setGameStarted] = useState(false)
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)

  const gameStateRef = useRef({
    bird: { x: 50, y: 150, width: 25, height: 25, velocity: 0 },
    pipes: [],
    score: 0,
    gameOver: false,
    running: false,
    frameCount: 0
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    let animationId

    const gameState = gameStateRef.current

    const GRAVITY = 0.5
    const FLAP_STRENGTH = -10
    const PIPE_WIDTH = 60
    const PIPE_GAP = 120
    const PIPE_SPACING = 200

    const drawBird = () => {
      const { bird } = gameState
      ctx.fillStyle = '#FFD700'
      ctx.beginPath()
      ctx.arc(bird.x + bird.width / 2, bird.y + bird.height / 2, bird.width / 2, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#FF6B6B'
      ctx.lineWidth = 2
      ctx.stroke()

      // Eye
      ctx.fillStyle = '#000'
      ctx.beginPath()
      ctx.arc(bird.x + bird.width / 2 + 3, bird.y + bird.height / 2 - 2, 4, 0, Math.PI * 2)
      ctx.fill()
    }

    const drawPipes = () => {
      ctx.fillStyle = '#2ECC71'
      gameState.pipes.forEach(pipe => {
        // Top pipe
        ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight)
        // Bottom pipe
        ctx.fillRect(pipe.x, pipe.topHeight + PIPE_GAP, PIPE_WIDTH, canvas.height - pipe.topHeight - PIPE_GAP)
      })
    }

    const drawScore = () => {
      ctx.fillStyle = '#000'
      ctx.font = '20px Arial'
      ctx.fillText(`Score: ${gameState.score}`, 10, 30)
    }

    const checkCollisions = () => {
      const { bird } = gameState

      // Ground collision
      if (bird.y + bird.height >= canvas.height) {
        return true
      }

      // Ceiling collision
      if (bird.y <= 0) {
        return true
      }

      // Pipe collision
      for (let pipe of gameState.pipes) {
        if (
          bird.x + bird.width > pipe.x &&
          bird.x < pipe.x + PIPE_WIDTH
        ) {
          if (bird.y < pipe.topHeight || bird.y + bird.height > pipe.topHeight + PIPE_GAP) {
            return true
          }
        }
      }

      return false
    }

    const updateGame = () => {
      if (!gameState.running) return

      const { bird } = gameState

      // Update bird position
      bird.velocity += GRAVITY
      bird.y += bird.velocity

      // Generate pipes
      if (gameState.frameCount % 90 === 0) {
        const minHeight = 50
        const maxHeight = canvas.height - PIPE_GAP - 50
        const topHeight = Math.random() * (maxHeight - minHeight) + minHeight
        gameState.pipes.push({
          x: canvas.width,
          topHeight: topHeight
        })
      }

      // Update pipes
      gameState.pipes = gameState.pipes.filter(pipe => {
        pipe.x -= 4
        return pipe.x + PIPE_WIDTH > 0
      })

      // Check for scoring
      gameState.pipes.forEach(pipe => {
        if (!pipe.scored && pipe.x + PIPE_WIDTH < bird.x) {
          pipe.scored = true
          gameState.score++
          setScore(gameState.score)
        }
      })

      gameState.frameCount++

      // Check collisions
      if (checkCollisions()) {
        gameState.gameOver = true
        gameState.running = false
        setGameOver(true)
      }
    }

    const gameLoop = () => {
      // Clear canvas
      ctx.fillStyle = '#87CEEB'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      updateGame()
      drawPipes()
      drawBird()
      drawScore()

      // Game over message
      if (gameState.gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.fillStyle = '#FFF'
        ctx.font = 'bold 40px Arial'
        ctx.textAlign = 'center'
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 30)
        ctx.font = '20px Arial'
        ctx.fillText(`Final Score: ${gameState.score}`, canvas.width / 2, canvas.height / 2 + 20)
        ctx.fillText('Click to restart', canvas.width / 2, canvas.height / 2 + 60)
      }

      animationId = requestAnimationFrame(gameLoop)
    }

    const handleClick = () => {
      if (!gameStarted) {
        setGameStarted(true)
        gameState.running = true
      } else if (!gameState.running && gameState.gameOver) {
        // Restart game
        gameState.bird = { x: 50, y: 150, width: 25, height: 25, velocity: 0 }
        gameState.pipes = []
        gameState.score = 0
        gameState.gameOver = false
        gameState.running = true
        gameState.frameCount = 0
        setScore(0)
        setGameOver(false)
      } else if (gameState.running) {
        gameState.bird.velocity = FLAP_STRENGTH
      }
    }

    const handleSpaceBar = (e) => {
      if (e.code === 'Space' && gameState.running) {
        e.preventDefault()
        gameState.bird.velocity = FLAP_STRENGTH
      }
    }

    canvas.addEventListener('click', handleClick)
    window.addEventListener('keydown', handleSpaceBar)

    gameLoop()

    return () => {
      canvas.removeEventListener('click', handleClick)
      window.removeEventListener('keydown', handleSpaceBar)
      cancelAnimationFrame(animationId)
    }
  }, [gameStarted])

  return (
    <div className="game-container">
      <h1>Flappy Bird Clone</h1>
      <canvas
        ref={canvasRef}
        width={400}
        height={600}
        className="game-canvas"
      />
      <div className="instructions">
        {!gameStarted ? (
          <p>Click or press Space to start flying!</p>
        ) : gameOver ? (
          <p>Click or press Space to restart</p>
        ) : (
          <p>Click or press Space to flap!</p>
        )}
      </div>
    </div>
  )
}

export default FlappyBird
