document.querySelector("form")?.addEventListener("submit", function(e) {

  const inputs = document.querySelectorAll("input[required], textarea[required], select[required]");

  for (let i = 0; i < inputs.length; i++) {
    if (inputs[i].value.trim() === "") {
      e.preventDefault();
      alert("Please fill all required fields");
      return;
    }
  }

});