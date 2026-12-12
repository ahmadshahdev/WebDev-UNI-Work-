// ----------------Task 1,2 & 3 -------------------

let emp = document.getElementsByTagName("p");

for (let i = 0; i < emp.length; i++) {
	console.log(emp[i].textContent);
}
//----------------------------------------------
// ----------------Task 4 -------------------

let emp2 = document.getElementsByClassName("emp");

for (const eName of emp2) {
	console.log(eName.textContent);
}

//------------------------------------------------
// ------------- Task 5 ------------------------

let emp3 = document.querySelector("#emp");
console.log(emp3.textContent);

//----------------------------------------------------
//---------------------- Task 6 ----------------------

let emp4 = document.querySelectorAll(".emp");

emp4.forEach((element) => {
	console.log(element.textContent);
});

//---------------------------------------------------------
//----------- Task 7,8,9,10 11 ----------------------------

function mark() {
	let p3 = document.createElement("p");
	let ename = prompt("Enter user name ");
	if (ename === null || ename === "") {
		console.log("enter valid name");
	} else {
		let isConform = confirm("Mark the Attendence ?");

		if (isConform == true) {
			p3.textContent= ename + " - Is Present";
			p3.style.color = "green";
		} else {
			p3.textContent= ename + " - Is Absent";
			p3.style.color = "red";
		}
		document.body.append(p3);
	}
}
