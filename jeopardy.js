// categories is the main data structure for the app; it looks like this:

//  [
//    { title: "Math",
//      clues: [
//        {question: "2+2", answer: 4, showing: null},
//        {question: "1+1", answer: 2, showing: null}
//        ...
//      ],
//    },
//    { title: "Literature",
//      clues: [
//        {question: "Hamlet Author", answer: "Shakespeare", showing: null},
//        {question: "Bell Jar Author", answer: "Plath", showing: null},
//        ...
//      ],
//    },
//    ...
//  ]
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

let gameOver = false;


/** Get NUM_CATEGORIES random category from API.
 *
 * Returns array of category ids
 */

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

/** Return object with data about a category:
 *
 *  Returns { title: "Math", clues: clue-array }
 *
 * Where clue-array is:
 *   [
 *      {question: "Hamlet Author", answer: "Shakespeare", showing: null},
 *      {question: "Bell Jar Author", answer: "Plath", showing: null},
 *      ...
 *   ]
 */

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

    return categoryData

}

/** Fill the HTML table#jeopardy with the categories & cells for questions.
 *
 * - The <thead> should be filled w/a <tr>, and a <td> for each category
 * - The <tbody> should be filled w/NUM_QUESTIONS_PER_CAT <tr>s,
 *   each with a question for each category in a <td>
 *   (initally, just show a "?" where the question/answer would go.)
 */

async function fillTable() {
    const htmlBoard = document.querySelector("#board")
    const thead = document.createElement("thead")
    const top = document.createElement("tr");
    const tbody = document.createElement("tbody")
    top.setAttribute("id", "categories");

   for(let y = 0; y < categories.length; y++){
    // console.log(`y is ${y}`)
        board[y] = []
        for(let x = 0; x < categories[y].clues.length; x++){
            // console.log(`x is ${x}`)
            // console.log(categories[y].clues[x])
            board[y][x] = categories[y].clues[x]
        }
    }

    for(let i = 0; i < categories.length; i++){
        // console.log(categories[i].title)
        const tableHeader = document.createElement("th")
        tableHeader.textContent = categories[i].title
        top.append(tableHeader)
        thead.append(top)
    }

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
    
    tbody.addEventListener('click', handleClick)

    // console.log(board.length)

    for(let y = 0; y < categories.length; y++){
        // console.log(board[y])
        for(let x = 0; x < categories[y].clues.length; x++){
            // console.log(y,x)
            let cell = document.getElementById(`${x}-${y}`)
            cell.textContent = `$${newBoard[x][y]}`
        }
    }

    //     for(let y = 0; y < categories.length; y++){
    //     // console.log(board[y])
    //     for(let x = 0; x < categories[y].clues.length; x++){
    //         // console.log(y,x)
    //         let question = document.getElementById(`${x}-${y}`)
    //         question.textContent = board[y][x].question
    //     }
    // }
    
    console.log(board)
}

/** Handle clicking on a clue: show the question or answer.
 *
 * Uses .showing property on clue to determine what to show:
 * - if currently null, show question & set .showing to "question"
 * - if currently "question", show answer & set .showing to "answer"
 * - if currently "answer", ignore click
 * */

function handleClick(evt) {
    let row = evt.target.id[0]
    let column = evt.target.id[2]
    console.log(row, column)
    // console.log(board[`${column}`][`${row}`])
    let click = board[`${column}`][`${row}`]
    console.log(click)
    let cell = document.getElementById(`${row}-${column}`)

    if(cell && click.showing === null){
        cell.classList.value = "showing-question"
        cell.textContent = click.question
        click.showing = "question";

    }

    else if(cell && click.showing !== null){
        cell.classList.value = "showing-answer"
        cell.textContent = click.answer
        click.showing = "answer"
    }

    else if(click.showing === "answer"){
        return
    }

}

/** Wipe the current Jeopardy board, show the loading spinner,
 * and update the button used to fetch data.
 */

function showSpinner() {
    spinner.classList.remove("hidden")
}

function hideSpinner() {
    spinner.classList.add("hidden")
}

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
/** Remove the loading spinner and update the button used to fetch data. */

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

/** Start game:
 *
 * - get random category Ids
 * - get data for each category
 * - create HTML table
 * */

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
// setupAndStart()

/** On click of start / restart button, set up game. */

// TODO

/** On page load, add event handler for clicking clues */

// TODO



// async function setupAndStart() {
//     // const getCats = 
//     // const catResponse = await axios.get('https://rithm-jeopardy.herokuapp.com/api/categories?',
//     //     {params: {
//     //         count: '15'
//     //     }}
//     // )

//     // const catData = catResponse.data
//     // console.log(catData)

//     // getCategoryIds(catData)

//     // // const WIDTH = 6

//     // const catArry = []
//     // let storedNums = [];
    
//     // // loop over catData and gen a random number that is then used as the index for catData 
//     // // so that 6 random categories are selected each time.
//     // while(catArry.length < WIDTH){
//     //     let ranNum = Math.floor(Math.random() * catData.length)
//     //     // console.log(ranNum)
//     //     if(!storedNums.includes(ranNum)){
//     //         catArry.push(catData[ranNum])
//     //         storedNums.push(ranNum);
//     //     }
//     // }
//     // console.log(catArry)
//     // // console.log(storedNums)

//     // const catTitle = catArry.map(function(title){
//     //     return title.title
//     // })
//     // console.log(catTitle)
    
//     // // first attempt at getting ids but moved to 2nd one below as this grabs all ids not just the selected 6. 
//     // // const catIds = catData.map(function(id){
//     // //     return id.id
//     // // }) // console.log(catIds)
    
//     // // getting ids from the catArry which selects 6 random categories 
//     // const catIds = catArry.map(function(id){
//     //     return id.id
//     // })

//     // // second attempt using Promise.all to run in parallel 
//     // const questionData = await Promise.all(catIds.map(async function(data){
//     //     return axios.get("https://rithm-jeopardy.herokuapp.com/api/category?",
//     //     {params: {
//     //         id: data
//     //     }}
//     // )
//     // })) 
    
//     // console.log(questionData)

//     // first attempt at getting all of the question data using a for of loop 
//     // const questionData = []
//     // for(id of catIds){
//     //     questionData.push(await axios.get("https://rithm-jeopardy.herokuapp.com/api/category?",
//     //     {params: {
//     //         id: id
//     //     }}))
        
//     // } 

//     // const clues = questionData.map(function(data){
//     //     return data.data.clues
//     // })

//     // console.log(clues)

//     // const board = []
//     // const htmlBoard = document.querySelector("#board")
//     // const top = document.createElement("tr");
//     // top.setAttribute("id", "column-top");

//     // for(let i = 0; i < catArry.length; i++){
//     //     const tableHeader = document.createElement("th")
//     //     tableHeader.textContent = catTitle[i]
//     //     top.append(tableHeader)
//     // }

//     // htmlBoard.append(top)

//     // for(let i = 0; i < catArry.length - 1; i++){
//     //     board[i] = []
//     //     const tableRow = document.createElement("tr")
//     //     htmlBoard.append(tableRow)
//     //     for(let j = 0; j < clues.length; j++){
//     //         board[i][j] = null;
//     //         const tableData = document.createElement("td")
//     //         htmlBoard.append(tableData)
//     //     }
    
        
//     // }

//     // console.log(board)

// }  




    

