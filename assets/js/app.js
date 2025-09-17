const cl= console.log;

const PostContainer = document.getElementById("PostContainer")
const postForm = document.getElementById("postForm")
const titlecontrol= document.getElementById("title")
const bodycontrol = document.getElementById("body")
const UserIdcontrol = document.getElementById("UserId")
const SubmitPostBtn = document .getElementById("SubmitPostBtn")
const UpdatePostBtn = document.getElementById("UpdatePostBtn")
const loader = document.getElementById("loader")

const snackbar =((mesg,icon)=>{
    Swal.fire({
        title : mesg,
        icon:icon,
        timer:2000
    })
})

const Base_url = "https://fetch-api-for-firebase-default-rtdb.asia-southeast1.firebasedatabase.app"
const Post_url = `${Base_url}/posts.json`;

const makeApiCall = (Api_url,methodName,mesgbody)=>{
    loader.classList.remove("d-none")
    let mesg = mesgbody ? JSON.stringify(mesgbody) : null
    cl(mesg)
    const Config_obj = {
        method : methodName,
        body : mesg,
        headers: { 
    "auth":"JWT token from LS",
    "Content-Type" : "application/json"
}
    }

   return fetch(Api_url,Config_obj)
    .then(res=>{
        if(!res.ok){
            throw new Error("Network Error")
        }
        cl(res)
        return res.json()
    })
    .catch(err=>{
        snackbar(err,'error')
    })
   .finally(()=>{
    loader.classList.add("d-none")
})

}
const ObjToArr =(data=>{
    let Arr = []
    for (const key in data) {
        Arr.unshift({... data[key],id:key})
    }
    return Arr
})
makeApiCall(Post_url,"GET",null)
.then(data=>{
   let NewArr =  ObjToArr(data);
   cl(NewArr)
   templating(NewArr)
   snackbar("Post Fetched Successfully","success")
})

const templating = ((res)=>{
    let Result= ''

    res.forEach(ele => {
        Result += `
         <div class="col-sm-4 mb-5" >
            <div class="card h-100" id="${ele.id}">
                <div class="card-header bg-warning">
                    <h2>${ele.title}</h2>
                </div>
                <div class="card-body">
                    <p>${ele.body}</p>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <i role="button" onclick="onEdit(this)"  class="fa-regular fa-pen-to-square fa-2x text-success"></i>
                    <i role="button" onclick="onRemove(this)" class="fa-solid fa-trash fa-2x text-danger"></i>
                </div>
            </div>
        </div>
        `
    });
    PostContainer.innerHTML = Result;
})
const createCard =(ele)=>{
    let col= document.createElement("div")
    col.className = 'col-sm-4 mb-5';
    col.innerHTML = `
          <div class="card h-100" id="${ele.id}">
                <div class="card-header bg-warning">
                    <h2>${ele.title}</h2>
                </div>
                <div class="card-body">
                    <p>${ele.body}</p>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <i role="button" onclick="onEdit(this)" class="fa-regular fa-pen-to-square fa-2x text-success"></i>
                    <i role="button" onclick="onRemove(this)" class="fa-solid fa-trash fa-2x text-danger"></i>
                </div>
            </div>
    `
    PostContainer.prepend(col)
}
const onAddPost =(eve)=>{
        eve.preventDefault()
        let  PostObj = {
            title:titlecontrol.value,
            body:bodycontrol.value,
            userId : UserIdcontrol.value
        }
        cl(PostObj)
        postForm.reset()
        makeApiCall(Post_url,"POST",PostObj)
        .then(res=>{
            cl(res)
            createCard({...PostObj,id:res.name})
            snackbar("Post is Added Successfully","success")
        })
}

const onEdit =ele=>{
    let Edit_id = ele.closest(".card").id
    localStorage.setItem("Edit_id",Edit_id)
    let Edit_url = `${Base_url}/posts/${Edit_id}.json`

    makeApiCall(Edit_url,"GET",null)
    .then(res=>{
        cl(res)
        titlecontrol.value = res.title;
        bodycontrol.value = res.body;
        UserIdcontrol.value = res.userId;

        SubmitPostBtn.classList.add("d-none")
        UpdatePostBtn.classList.remove("d-none")
    })

}
const onUpdatePost= ele=>{
    let Update_id = localStorage.getItem("Edit_id")

    let Update_Url= `${Base_url}/posts/${Update_id}.json`

    let updateObj = {
        title:titlecontrol.value,
            body:bodycontrol.value,
            userId : UserIdcontrol.value,
            id :Update_id
    }
    makeApiCall(Update_Url,"PATCH",updateObj)
    .then(res=>{
        let card = document.getElementById(Update_id)
        card.querySelector(".card-header h2").innerHTML = res.title
        card.querySelector(".card-body p").innerHTML = res.body
        postForm.reset()
        SubmitPostBtn.classList.remove("d-none")
        UpdatePostBtn.classList.add("d-none")

        snackbar("Post is Updated successfully","success")
    })
}

const onRemove= (ele)=>{
    Swal.fire({
  title: "Are you sure?",
  text: "You won't  remove this post!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
}).then((result) => {
  if (result.isConfirmed) {
    let Remove_id= ele.closest(".card").id
    cl(Remove_id)
    let Remove_Url = `${Base_url}/posts/${Remove_id}.json`
    cl(Remove_Url)
    makeApiCall(Remove_Url,"DELETE",null)
    .then(res=>{
        ele.closest(".col-sm-4").remove()
        snackbar("Post is Removed Successfully","success")
    })
  }
});
}

postForm.addEventListener("submit",onAddPost)
UpdatePostBtn.addEventListener("click",onUpdatePost)