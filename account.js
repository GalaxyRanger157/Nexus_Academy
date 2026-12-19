const createForm = document.querySelector("#create-account-form");
const switchForm = document.querySelector("#switch-account-form");
const accountSelect = document.querySelector("#account-select");
const deleteButton = document.querySelector("#delete-account");

function showMessage(form, message) {
  const output = form.querySelector(".form-message");
  if (output) output.textContent = message;
}

function refreshAccounts() {
  const accounts = Nexus.accounts();
  accountSelect.replaceChildren();
  accounts.forEach((account) => {
    const option = document.createElement("option");
    option.value = account.id;
    option.textContent = `${account.avatar} ${account.displayName}`;
    option.selected = account.id === Nexus.currentAccountId();
    accountSelect.append(option);
  });
  if (!accounts.length) {
    const option = document.createElement("option");
    option.textContent = "No local profiles yet";
    option.value = "";
    accountSelect.append(option);
  }
  accountSelect.disabled = accounts.length === 0;
  switchForm.querySelector("button").disabled = accounts.length === 0;
  deleteButton.disabled = !Nexus.currentAccount();
}

createForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = new FormData(createForm);
  try {
    Nexus.createAccount({
      displayName: values.get("displayName"),
      bio: values.get("bio"),
      avatar: values.get("avatar")
    });
    const draft = sessionStorage.getItem("nexusAcademy.editorDraft");
    if (new URLSearchParams(location.search).get("return") === "editor" && draft) {
      const { type } = JSON.parse(draft);
      location.href = `editor.html?type=${encodeURIComponent(type)}`;
    } else {
      location.href = "profile.html";
    }
  } catch (error) {
    showMessage(createForm, error.message);
  }
});

switchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    Nexus.useAccount(accountSelect.value);
    location.href = "profile.html";
  } catch (error) {
    showMessage(switchForm, error.message);
  }
});

deleteButton.addEventListener("click", () => {
  const account = Nexus.currentAccount();
  if (!account || !confirm(`Delete the local profile for ${account.displayName}, along with its programs and comments?`)) return;
  Nexus.deleteCurrentAccount();
  refreshAccounts();
});

refreshAccounts();
