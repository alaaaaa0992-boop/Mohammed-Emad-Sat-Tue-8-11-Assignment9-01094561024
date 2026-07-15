var nameInput = document.getElementById("nameInput");
var phoneInput = document.getElementById("phoneInput");
var emailInput = document.getElementById("emailInput");
var addressInput = document.getElementById("addressInput");
var groupInput = document.getElementById("groupInput");
var notesInput = document.getElementById("notesInput");
var favoriteInput = document.getElementById("favoriteInput");
var emergencyInput = document.getElementById("emergencyInput");

var nameError = document.getElementById("nameError");
var phoneError = document.getElementById("phoneError");
var emailError = document.getElementById("emailError");

var contactForm = document.getElementById("contactForm");
var contactModal = document.getElementById("contactModal");
var saveContactBtn = document.getElementById("saveContactBtn");
var addContactBtn = document.querySelector(".add-contact-btn");
var modalTitle = document.querySelector(".modal-title");
var photoCircle = document.querySelector(".photo-circle");

var contactsList = document.getElementById("contactsList");
var favoritesList = document.getElementById("favoritesList");
var emergencyList = document.getElementById("emergencyList");

var totalCount = document.getElementById("totalCount");
var favoriteCount = document.getElementById("favoriteCount");
var emergencyCount = document.getElementById("emergencyCount");
var contactsTextCount = document.getElementById("contactsTextCount");

var searchInput = document.getElementById("searchInput");

var contacts = JSON.parse(localStorage.getItem("contacts")) || [];
var editIndex = -1;


function showError(input, errorBox, message) {
  input.classList.add("input-error");
  errorBox.innerHTML = message;
  errorBox.style.display = "block";
}


function hideError(input, errorBox) {
  input.classList.remove("input-error");
  errorBox.innerHTML = "";
  errorBox.style.display = "none";
}


function resetForm() {
  contactForm.reset();

  hideError(nameInput, nameError);
  hideError(phoneInput, phoneError);
  hideError(emailInput, emailError);
}


function setAddMode() {
  editIndex = -1;
  modalTitle.innerHTML = "Add New Contact";
  saveContactBtn.innerHTML = '<i class="fa-solid fa-check"></i> Save Contact';
  photoCircle.innerHTML = '<i class="fa-solid fa-user"></i>';
  resetForm();
}


function validateName(showRequired) {
  var nameValue = nameInput.value.trim();
  var nameRegex = /^[A-Za-z ]{2,50}$/;

  if (nameValue === "" && showRequired === false) {
    hideError(nameInput, nameError);
    return false;
  }

  if (nameRegex.test(nameValue) === false) {
    showError(
      nameInput,
      nameError,
      "Name should contain only letters and spaces (2-50 characters)"
    );

    return false;
  }

  hideError(nameInput, nameError);
  return true;
}


function validatePhone(showRequired) {
  var phoneValue = phoneInput.value.trim();
  var phoneRegex = /^(010|011|012|015)[0-9]{8}$|^\+20(10|11|12|15)[0-9]{8}$/;

  if (phoneValue === "" && showRequired === false) {
    hideError(phoneInput, phoneError);
    return false;
  }

  if (phoneRegex.test(phoneValue) === false) {
    showError(
      phoneInput,
      phoneError,
      "Please enter a valid Egyptian phone number"
    );

    return false;
  }

  hideError(phoneInput, phoneError);
  return true;
}


function validateEmail() {
  var emailValue = emailInput.value.trim();
  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (emailValue === "") {
    hideError(emailInput, emailError);
    return true;
  }

  if (emailRegex.test(emailValue) === false) {
    showError(
      emailInput,
      emailError,
      "Please enter a valid email address"
    );

    return false;
  }

  hideError(emailInput, emailError);
  return true;
}


function normalizePhone(phone) {
  if (phone.indexOf("+20") === 0) {
    phone = "0" + phone.slice(3);
  }

  return phone;
}


function checkDuplicateContact(phoneValue, emailValue) {
  for (var i = 0; i < contacts.length; i++) {
    if (i === editIndex) {
      continue;
    }

    if (contacts[i].phone === phoneValue) {
      showError(phoneInput, phoneError, "This phone number already exists");

      Swal.fire({
        icon: "error",
        title: "Duplicate Phone",
        text: "This phone number already exists."
      });

      return true;
    }

    if (emailValue !== "" && contacts[i].email.toLowerCase() === emailValue.toLowerCase()) {
      showError(emailInput, emailError, "This email address already exists");

      Swal.fire({
        icon: "error",
        title: "Duplicate Email",
        text: "This email address already exists."
      });

      return true;
    }
  }

  return false;
}


function saveContacts() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}


function getInitials(name) {
  var words = name.trim().split(" ");
  var initials = "";

  initials += words[0][0];

  if (words.length > 1) {
    initials += words[1][0];
  } else if (words[0].length > 1) {
    initials += words[0][1];
  }

  return initials.toUpperCase();
}


function renderCounts() {
  var favCount = 0;
  var emerCount = 0;

  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite === true) {
      favCount++;
    }

    if (contacts[i].emergency === true) {
      emerCount++;
    }
  }

  totalCount.innerHTML = contacts.length;
  favoriteCount.innerHTML = favCount;
  emergencyCount.innerHTML = emerCount;
  contactsTextCount.innerHTML = contacts.length;
}


function renderContacts() {
  var searchValue = searchInput.value.toLowerCase();

  contactsList.innerHTML = "";

  var visibleContacts = 0;

  for (var i = 0; i < contacts.length; i++) {
    var contact = contacts[i];

    var contactSearchText =
      contact.name.toLowerCase() + " " +
      contact.phone.toLowerCase() + " " +
      contact.email.toLowerCase();

    if (contactSearchText.indexOf(searchValue) === -1) {
      continue;
    }

    visibleContacts++;

    var emailRow = "";
    var addressRow = "";
    var groupBadge = "";
    var emergencyBadge = "";
    var favoriteBadge = "";
    var emailButton = "";

    if (contact.email !== "") {
      emailRow =
        '<div class="contact-line">' +
          '<span class="line-icon email-line-icon"><i class="fa-solid fa-envelope"></i></span>' +
          '<span>' + contact.email + '</span>' +
        '</div>';

      emailButton =
        '<a class="card-action email-action" href="mailto:' + contact.email + '">' +
          '<i class="fa-solid fa-envelope"></i>' +
        '</a>';
    }

    if (contact.address !== "") {
      addressRow =
        '<div class="contact-line">' +
          '<span class="line-icon address-line-icon"><i class="fa-solid fa-location-dot"></i></span>' +
          '<span>' + contact.address + '</span>' +
        '</div>';
    }

    if (contact.group !== "") {
      groupBadge = '<span class="group-badge">' + contact.group + '</span>';
    }

    if (contact.emergency === true) {
      emergencyBadge = '<span class="emergency-badge"><i class="fa-solid fa-heart-pulse"></i> Emergency</span>';
    }

    if (contact.favorite === true) {
      favoriteBadge = '<span class="avatar-star"><i class="fa-solid fa-star"></i></span>';
    }

    contactsList.innerHTML +=
      '<div class="contact-card">' +

        '<div class="contact-card-header">' +

          '<div class="contact-avatar">' +
            '<span>' + getInitials(contact.name) + '</span>' +
            favoriteBadge +
          '</div>' +

          '<div class="contact-main-info">' +
            '<h3>' + contact.name + '</h3>' +

            '<div class="contact-line">' +
              '<span class="line-icon phone-line-icon"><i class="fa-solid fa-phone"></i></span>' +
              '<span>' + contact.phone + '</span>' +
            '</div>' +
          '</div>' +

        '</div>' +

        '<div class="contact-card-middle">' +
          emailRow +
          addressRow +

          '<div class="badges-box">' +
            groupBadge +
            emergencyBadge +
          '</div>' +
        '</div>' +

        '<div class="contact-card-footer">' +
          '<div class="footer-actions-left">' +
            '<a class="card-action call-action" href="tel:' + contact.phone + '">' +
              '<i class="fa-solid fa-phone"></i>' +
            '</a>' +

            emailButton +
          '</div>' +

          '<div class="footer-actions-right">' +
            '<button class="small-action favorite-small-action" type="button" onclick="toggleFavorite(' + i + ')">' +
              '<i class="fa-' + (contact.favorite === true ? 'solid' : 'regular') + ' fa-star"></i>' +
            '</button>' +

            '<button class="small-action emergency-small-action" type="button" onclick="toggleEmergency(' + i + ')">' +
              '<i class="fa-solid fa-heart-pulse"></i>' +
            '</button>' +

            '<button class="small-action edit-small-action" type="button" onclick="editContact(' + i + ')">' +
              '<i class="fa-solid fa-pen"></i>' +
            '</button>' +

            '<button class="small-action delete-small-action" type="button" onclick="deleteContact(' + i + ')">' +
              '<i class="fa-solid fa-trash"></i>' +
            '</button>' +
          '</div>' +
        '</div>' +

      '</div>';
  }

  if (visibleContacts === 0) {
    contactsList.innerHTML =
      '<div class="empty-state">' +
        '<div class="empty-icon">' +
          '<i class="fa-solid fa-address-book"></i>' +
        '</div>' +
        '<h3>No contacts found</h3>' +
        '<p>Click "Add Contact" to get started</p>' +
      '</div>';
  }
}


function renderSideLists() {
  favoritesList.innerHTML = "";
  emergencyList.innerHTML = "";

  favoritesList.classList.remove("has-data");
  emergencyList.classList.remove("has-data");

  var favFound = false;
  var emerFound = false;

  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite === true) {
      favFound = true;
      favoritesList.classList.add("has-data");

      favoritesList.innerHTML +=
        '<div class="side-contact">' +
          '<div class="side-contact-info">' +
            '<div class="side-contact-avatar">' + getInitials(contacts[i].name) + '</div>' +
            '<div>' +
              '<h4>' + contacts[i].name + '</h4>' +
              '<p>' + contacts[i].phone + '</p>' +
            '</div>' +
          '</div>' +

          '<a class="side-call-btn favorite-call-btn" href="tel:' + contacts[i].phone + '">' +
            '<i class="fa-solid fa-phone"></i>' +
          '</a>' +
        '</div>';
    }

    if (contacts[i].emergency === true) {
      emerFound = true;
      emergencyList.classList.add("has-data");

      emergencyList.innerHTML +=
        '<div class="side-contact">' +
          '<div class="side-contact-info">' +
            '<div class="side-contact-avatar">' + getInitials(contacts[i].name) + '</div>' +
            '<div>' +
              '<h4>' + contacts[i].name + '</h4>' +
              '<p>' + contacts[i].phone + '</p>' +
            '</div>' +
          '</div>' +

          '<a class="side-call-btn emergency-call-btn" href="tel:' + contacts[i].phone + '">' +
            '<i class="fa-solid fa-phone"></i>' +
          '</a>' +
        '</div>';
    }
  }

  if (favFound === false) {
    favoritesList.innerHTML = "<p>No favorites yet</p>";
  }

  if (emerFound === false) {
    emergencyList.innerHTML = "<p>No emergency contacts</p>";
  }
}


function renderAll() {
  renderCounts();
  renderContacts();
  renderSideLists();
}


function toggleFavorite(index) {
  contacts[index].favorite = !contacts[index].favorite;

  saveContacts();
  renderAll();
}


function toggleEmergency(index) {
  contacts[index].emergency = !contacts[index].emergency;

  saveContacts();
  renderAll();
}


function getModalObject() {
  var modalObject = bootstrap.Modal.getInstance(contactModal);

  if (modalObject === null) {
    modalObject = new bootstrap.Modal(contactModal);
  }

  return modalObject;
}


function editContact(index) {
  editIndex = index;

  var contact = contacts[index];

  modalTitle.innerHTML = "Edit Contact";
  saveContactBtn.innerHTML = '<i class="fa-solid fa-check"></i> Update Contact';
  photoCircle.innerHTML = getInitials(contact.name);

  nameInput.value = contact.name;
  phoneInput.value = contact.phone;
  emailInput.value = contact.email;
  addressInput.value = contact.address;
  groupInput.value = contact.group;
  notesInput.value = contact.notes;
  favoriteInput.checked = contact.favorite;
  emergencyInput.checked = contact.emergency;

  hideError(nameInput, nameError);
  hideError(phoneInput, phoneError);
  hideError(emailInput, emailError);

  var modalObject = getModalObject();
  modalObject.show();
}


function deleteContact(index) {
  Swal.fire({
    icon: "warning",
    title: "Delete Contact?",
    text: "Are you sure you want to delete " + contacts[index].name + "? This action cannot be undone.",
    showCancelButton: true,
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#3498db",
    cancelButtonColor: "#6b7280"
  }).then(function (result) {
    if (result.isConfirmed === true) {
      contacts.splice(index, 1);

      saveContacts();
      renderAll();

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Contact has been deleted.",
        showConfirmButton: false,
        timer: 1600
      });
    }
  });
}


nameInput.addEventListener("input", function () {
  validateName(false);
});


phoneInput.addEventListener("input", function () {
  validatePhone(false);
});


emailInput.addEventListener("input", function () {
  validateEmail();
});


searchInput.addEventListener("input", function () {
  renderContacts();
});


addContactBtn.addEventListener("click", function () {
  setAddMode();
});


saveContactBtn.addEventListener("click", function () {
  var isNameValid = validateName(true);

  if (isNameValid === false) {
    Swal.fire({
      icon: "error",
      title: "Invalid Name",
      text: "Name should contain only letters and spaces (2-50 characters)"
    });

    return;
  }

  var isPhoneValid = validatePhone(true);

  if (isPhoneValid === false) {
    Swal.fire({
      icon: "error",
      title: "Invalid Phone",
      text: "Please enter a valid Egyptian phone number (e.g., 01012345678 or +201012345678)"
    });

    return;
  }

  var isEmailValid = validateEmail();

  if (isEmailValid === false) {
    Swal.fire({
      icon: "error",
      title: "Invalid Email",
      text: "Please enter a valid email address"
    });

    return;
  }

  var nameValue = nameInput.value.trim();
  var phoneValue = normalizePhone(phoneInput.value.trim());
  var emailValue = emailInput.value.trim();
  var addressValue = addressInput.value.trim();
  var groupValue = groupInput.value;
  var notesValue = notesInput.value.trim();

  var isDuplicate = checkDuplicateContact(phoneValue, emailValue);

  if (isDuplicate === true) {
    return;
  }

  var contact = {
    name: nameValue,
    phone: phoneValue,
    email: emailValue,
    address: addressValue,
    group: groupValue,
    notes: notesValue,
    favorite: favoriteInput.checked,
    emergency: emergencyInput.checked
  };

  if (editIndex === -1) {
    contacts.push(contact);

    saveContacts();
    renderAll();

    var modalObjectAdd = getModalObject();
    modalObjectAdd.hide();

    resetForm();

    Swal.fire({
      icon: "success",
      title: "Added!",
      text: "Contact has been added successfully.",
      showConfirmButton: false,
      timer: 1600
    });
  } else {
    contacts[editIndex] = contact;

    saveContacts();
    renderAll();

    var modalObjectEdit = getModalObject();
    modalObjectEdit.hide();

    resetForm();
    setAddMode();

    Swal.fire({
      icon: "success",
      title: "Updated!",
      text: "Contact has been updated successfully.",
      showConfirmButton: false,
      timer: 1600
    });
  }
});


contactModal.addEventListener("hidden.bs.modal", function () {
  setAddMode();
});


renderAll();