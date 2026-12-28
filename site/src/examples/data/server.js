// [{ shop: 'Port', cups: 3 }, { shop: 'Park', cups: 2 }, …]
const answer = await fetch('/orders')
const data = await answer.json()
