
const spinner = document.querySelector("#spinner")
const header = document.querySelector('header')
const button = document.createElement('button')
button.setAttribute("id", 'start')
button.textContent = "Start!"

header.append(button)


let categories = [];
const WIDTH = 6
const board = []
const newBoard = 
    [[200, 200, 200 , 200, 200, 200],
    [400, 400, 400 , 400, 400, 400],
    [600, 600, 600 , 600, 600, 600],
    [800, 800, 800 , 800, 800, 800],
    [1000, 1000, 1000 , 1000, 1000, 1000]]

// function that makes the get request to the API to get the catigories needed so that 
// the ids can be extracted for the next function getCategory(catId)
// this returns an array of ids. 
async function getCategoryIds() {
    const catResponse = await axios.get('https://rithm-jeopardy.herokuapp.com/api/categories?',
        {params: {
            count: '15'
        }}
    )

    const catData = catResponse.data
    // console.log(catData)

    const catArry = []
    let storedNums = [];
    
// loop over catData and gen a random number that is then used as the index for catData 
// so that 6 random categories are selected each time.
    while(catArry.length < WIDTH){
        let ranNum = Math.floor(Math.random() * catData.length)
        // console.log(ranNum)
// if statement to prevent duplicate categories from appearing
        if(!storedNums.includes(ranNum)){
            catArry.push(catData[ranNum])
            storedNums.push(ranNum);
        }
    }
    // console.log(catArry)
    // console.log(storedNums)
    
// getting ids from the catArry which selects 6 random categories 
    const catIds = catArry.map(function(id){
        return id.id
    })

    return catIds

}

// this function makes the get request to get the the clues for each category id that is plugged in.
// it returns each clue as a seperate item so that each one is added to the global categories array located above.
async function getCategory(catId) {
    // second attempt using Promise.all to run in parallel 
    const catData = await axios.get("https://rithm-jeopardy.herokuapp.com/api/category?",
        {params: {
            id: catId
        }}
    )
    
    const questionData = catData.data

    // console.log(questionData)

    let {title: title, clues: clues} = questionData

    // console.log({title: title, clues: clues.map(function(data){
    //     return {question: data.question, answer: data.answer, showing: null}
    // })})

    const categoryData = {title: title, clues: clues.map(function(data){
        return {question: data.question, answer: data.answer, showing: null}
    })}
    // console.log(categoryData)
    return categoryData

}

// function that takes the data pulled from above and makes the DOM table and fills the global array board from above.
async function fillTable() {
    const htmlBoard = document.querySelector("#board")
    const thead = document.createElement("thead")
    const top = document.createElement("tr");
    const tbody = document.createElement("tbody")
    top.setAttribute("id", "categories");

// loops that is populating the global array board with the information from getCategory().
   for(let y = 0; y < categories.length; y++){
    // console.log(`y is ${y}`)
        board[y] = []
        for(let x = 0; x < categories[y].clues.length; x++){
            // console.log(`x is ${x}`)
            // console.log(categories[y].clues[x])
            board[y][x] = categories[y].clues[x]
        }
    }

// loop that is making the categories row which is pulled from the global categories array from above.
    for(let i = 0; i < categories.length; i++){
        // console.log(categories[i].title)
        const tableHeader = document.createElement("th")
        tableHeader.textContent = categories[i].title
        top.append(tableHeader)
        thead.append(top)
    }

// loops that are creating the data cells for the table and adding ids which are used for handleClick().
    for(let y = 0; y < board[0].length; y++){
        const tableRow = document.createElement("tr")
        for(let x = 0; x < categories.length; x++){
            const tableCell = document.createElement("td")
            // cell.setAttribute("id", `y is ${y} - x is ${x}`)
            tableCell.setAttribute("id", `${y}-${x}`)
            tableCell.classList.add("hidden-question")
            // console.log(categories[i].clues[j])
            tableRow.append(tableCell)
        } 
        tbody.append(tableRow)
    }

    htmlBoard.append(thead, tbody)

// the eventListener for the table that allows user to click on the data cells.
    tbody.addEventListener('click', handleClick)

    // console.log(board.length)

// loops that add the dollar amounts to the data cells for the intro of the game.
// uses the pre-made global array newBoard to get the dollar amounts for each cell.
    for(let y = 0; y < categories.length; y++){
        // console.log(board[y])
        for(let x = 0; x < categories[y].clues.length; x++){
            // console.log(y,x)
            let cell = document.getElementById(`${x}-${y}`)
            cell.textContent = `$${newBoard[x][y]}`
        }
    }
    
    // console.log(board)
}

// function that handles the click events when a user clicks on a cell in the table.
function handleClick(evt) {
// setting so that when a user clicks on a data cell it stores the id inside of the variables row and column
// this is so that you can match the id of the data cell with the array indexes of board.
    let row = evt.target.id[0]
    let column = evt.target.id[2]
    // console.log(row, column)
    // console.log(board[`${column}`][`${row}`])
// this is where you are pulling the question/answer from the global array board.
    let click = board[`${column}`][`${row}`]
    // console.log(click)
// this is where you are selecting which data cell to be used. 
    let cell = document.getElementById(`${row}-${column}`)

// if statemant that allows yous to input the data from "board" into the DOM element that has the matching id of the 
// board array indexes. 
    if(cell && click.showing === null){
        cell.classList.value = "showing-question"
        cell.textContent = click.question
        click.showing = "question";

    }

// this is switching from showing the questions to showing the answers which is also stored in "board".
    else if(cell && click.showing !== null){
        cell.classList.value = "showing-answer"
        cell.textContent = click.answer
        click.showing = "answer"
    }

// else if so that if the answer is showing it does nothing. 
    else if(click.showing === "answer"){
        return
    }
}

// the 2 functions to change the class of the added spinner from Font Awesome's CSS library.
function showSpinner() {
    spinner.classList.remove("hidden")
}

function hideSpinner() {
    spinner.classList.add("hidden")
}

// function that starts the game and switches the start button text to restart 
function showLoadingView() {
        button.addEventListener('click', async function(){
            showSpinner();
            if(button.textContent === "Start!"){
                await setupAndStart()
                button.textContent = "Restart!"
            }
            else {
                await hideLoadingView()
            }
            
            hideSpinner()
        })
}

// this function handles what happens when you click the button when the textContent is equal to restart.
// which it will delete the current table and rerun setupAndStart()
async function hideLoadingView() {
    const table = document.querySelector("#board")
    if(table){
        table.remove()
    }

    const newTable = document.createElement("table")
    newTable.setAttribute("id", "board")
    document.querySelector("#game-contanier").appendChild(newTable)

    await setupAndStart()
}

// function that connects getCategoryIds and getCategory() so that the global array "categories"
// is populated with data from the API. 
async function setupAndStart() {
    const catIds = await getCategoryIds();
    // console.log(catIds)
    categories = await Promise.all(catIds.map(function(id){
        return getCategory(id)
    }))

    // console.log(categories)

    fillTable()

}  

showLoadingView()