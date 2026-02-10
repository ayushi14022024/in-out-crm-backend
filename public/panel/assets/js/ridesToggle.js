function togClass() {
  var element = document.getElementById("toggleClass");
  element.classList.toggle("chn");
}

// new Lightpick({
//   field: document.getElementById("demo-2"),
//   singleDate: false,
//   onSelect: function (start, end) {
//     document.getElementById("result-2").innerHTML = rangeText(start, end);
//   },
// });

function openDD() {
  document.getElementById("mySideDD").style.width = "100%";
  var element = document.getElementById("body");
  element.classList.add("overflowfix");
}

function closeDD() {
  document.getElementById("mySideDD").style.width = "0";
  var element = document.getElementById("body");
  element.classList.remove("overflowfix");
}

function togClass() {
  var element = document.getElementById("toggleClass");
  element.classList.toggle("chn");
}

// new Lightpick({
//   field: document.getElementById("demo-2"),
//   singleDate: false,
//   onSelect: function (start, end) {
//     document.getElementById("result-2").innerHTML = rangeText(start, end);
//   },
// });


function togAdvSrcClass() 
{
   var element = document.getElementById("advsrcFG");
   element.classList.toggle("advSrchHide");
}

$(document).ready(function () {
			
  $(".drop1").click(function(){
   $(".d1").slideToggle();
 })
 
});

$(document).click(function (e) {
 if ($(e.target).parents(".dropDownWrap").length === 0) {
   $(".commonDrop").hide();
 }
}); 	
function togClass() 
			{
			   var element = document.getElementById("toggleClass");
			   element.classList.toggle("chn");
			}
$(document).click(function (e) {
 if ($(e.target).parents(".dropDownWrap").length === 0) {
   $(".commonDrop").hide();
 }
}); 	

// $(document).ready(function() {
//   $('.owl-carousel').owlCarousel({
//   loop: true,
//   margin: 10,
//   responsiveClass: true,
//   responsive: {
//     0: {
//     items: 1,
//     nav: true
//     },
//     600: {
//     items: 3,
//     nav: false
//     },
//     1000: {
//     items: 3,
//     nav: true,
//     loop: false,
//     margin: 20
//     }
//   }
//   })
// })

function togReply() 
	{
	   var element = document.getElementById("postBox");
	   element.classList.toggle("boxOn");
	}
	
	function togReply1() 
	{
	   var element = document.getElementById("postBox1");
	   element.classList.toggle("boxOn");
	}

  function openCD() {
    document.getElementById("mySideCD").style.width = "100%";
    var element = document.getElementById("body");
    element.classList.add("overflowfix");
  }
  
  function closeCD() {
    document.getElementById("mySideCD").style.width = "0";
    var element = document.getElementById("body");
    element.classList.remove("overflowfix");
  }