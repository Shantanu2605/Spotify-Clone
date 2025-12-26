
 let currentSong= new Audio;

 let active=  false;
 let currfolder;
 let songs;
async function getSongs(folder) {
    currfolder = `collection/${folder}`;
    let a = await fetch(`http://127.0.0.1:5500/Web_Dev/Spotify/collection/${folder}/`);
    let response = await a.text();
    
    let div = document.createElement("div");
    div.innerHTML = response;
    let as = div.getElementsByTagName("a");
    
    let songUl = document.querySelector(".cards");
    songUl.innerHTML = ""; // FIX 1: Clear the previous playlist before adding new songs!
    
    songs = [];
    for (let i = 0; i < as.length; i++) {
        const element = as[i];
        if (element.href.endsWith(".mp3")) {
            let parts = element.href.split(`collection/${folder}/`);
            let filename = parts[parts.length - 1]; 
            songs.push(filename); 
            
            let songName = decodeURI(filename).replace(".mp3", ""); 

            songUl.innerHTML += `
            <div class="card" data-filename="${filename}">
                <div class="image">
                    <img class="play" src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTl9HG8iF1iC7lBIX5bdvI8IKRjiUK2VjncTw&s" alt="">
                    <img src="https://i.scdn.co/image/ab67616d0000b2733d8df7193d625455be369fc3" height="180px" alt="">
                </div>
                <span class="title">${songName}</span>
                <span class="author">Author Name</span>
            </div>`;
        }
    }

    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", item => {
            let track = item.currentTarget.dataset.filename;
            playMusic(track);
        })
    })

}
const playMusic=(track, pause=false)=>{
    // let audio= new Audio("songs/" + track)
    
    currentSong.src= `${currfolder}/` + track
    if (!pause) {
        currentSong.play()
        document.getElementById("play").innerHTML= '<img src="pause.svg" alt="">'
    }
    document.querySelector(".sname").innerHTML= track
    

}

async function displayAlbums() {
    let a = await fetch(`http://127.0.0.1:5500/Web_Dev/Spotify/collection/`);
    let response = await a.text();
    let div= document.createElement("div")
    div.innerHTML= response
    console.log(div);
    let anchors= div.getElementsByTagName("a")
    let array= Array.from(anchors)
        // console.log(e.href);
        for (let index = 0; index < array.length; index++) {
            const e = array[index]         
        
        if(e.href.includes("collection/")){
            let folder= e.href.split("collection/").slice(-1)[0]
            let a = await fetch(`http://127.0.0.1:5500/Web_Dev/Spotify/collection/${folder}/info.json`);
            let response = await a.json();
            let cardContainer= document.querySelector(".left").getElementsByTagName("ul")[1]
            cardContainer.innerHTML +=  `<li data-folder=${folder} class="libcard">
                    <img src="https://cdn-icons-png.flaticon.com/512/6000/6000250.png" height="35px" alt="">
                    <div class="info">
                       <a href="">${response.title}</a>
                       <a href="">${response.desc}</a>
                        
                    </div>
                </li>`
            

            
        }
    }
        

    
}

async function main() {
   
    await getSongs('songs');

    playMusic(songs[0], true)

    await displayAlbums()



    
    document.getElementById("play").addEventListener("click", ()=>{
        if(currentSong.paused){
            currentSong.play()
            document.getElementById("play").innerHTML= '<img src="pause.svg" alt="">'
            
        }
        else{
            currentSong.pause()   
            document.getElementById("play").innerHTML= '<img src="play.svg" alt="">'
        }
    })
    

    currentSong.addEventListener("timeupdate", ()=>{
        let t= parseInt(currentSong.currentTime)
        let time
        if (t>=60) {         
              time= `0${parseInt(t/60)}: ${parseInt(t%60)}`
        }
        else{
            time= `00:${t}`
        }
        let min= parseInt(currentSong.duration/60)
        let sec= parseInt(currentSong.duration%60)

        document.querySelector(".aname").innerHTML=  `${time} / ${min}:${sec}`
        document.querySelector(".rect").style.left= (currentSong.currentTime/currentSong.duration)*100 + "%"
        

    })

    document.querySelector(".seekbar").addEventListener("click", e=>{
        let percent= (e.offsetX/e.target.getBoundingClientRect().width)*100
        document.querySelector(".rect").style.left= percent +"%"
        currentSong.currentTime= (currentSong.duration*percent)/100

    })

    document.querySelector(".hamburger").addEventListener("click", ()=>{
        if (active==false) {
             document.querySelector(".left").style.left=0;
             document.querySelector(".menu").style.display= "block"
             document.querySelector(".hamburger").innerHTML= '<img src="close.svg">'
             active=true
        }
        else{
            document.querySelector(".left").style.left="-100%";
            document.querySelector(".menu").style.display= "none"
            document.querySelector(".hamburger").innerHTML= '<img src="hamburger.svg">'
            active=false

        }
       

    })
       document.getElementById("prev").addEventListener("click", ()=>{

        let index= songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        if (index-1>=0) {
            playMusic(songs[index-1]);
            
        }
    })



    document.getElementById("next").addEventListener("click", ()=>{

        let index= songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        if (index+1<songs.length) {
            playMusic(songs[index+1]);
            
        }
    })

    document.querySelector(".sound").getElementsByTagName("input")[0].addEventListener("change", (e)=>{
        currentSong.volume= (e.target.value)/100
        
    })

   Array.from(document.getElementsByClassName("libcard")).forEach(element => {
    element.addEventListener("click", async (item) => {
        
        // FIX 4: Do NOT add a trailing slash here. Just pass the folder name.
        let folderName = item.currentTarget.dataset.folder;
        
        songs = await getSongs(folderName);
       
    })
});

   document.querySelector(".sound").getElementsByTagName("img")[0].addEventListener("click", (e)=>{
   
    if(currentSong.volume){
        currentSong.volume=0
        e.target.src= "mute.svg"
        document.querySelector(".sound").getElementsByTagName("input")[0].value= 0
    }
    else{
        e.target.src= "sound.svg"
        currentSong.volume=0.1;
        document.querySelector(".sound").getElementsByTagName("input")[0].value= 10

    }
   })
}

main();