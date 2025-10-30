var isFieldExist = function (fieldName){
    return document.getElementById(fieldName);
};
function onSubmit() {
    if (document.getElementById('login_input') && document.getElementById("login_input").value.length == 0){
        return false;
    }
    if (document.getElementById('iin_input') && document.getElementById("iin_input").value.length == 0){
        return false;
    }
    if (document.getElementById("pass_input").value.length == 0) {
        return false;
    }
    var languageSelect = document.getElementById("language");
    if (languageSelect)
        localStorage.language = languageSelect.value;

    var user = JSON.stringify({
        login: isFieldExist("login_input") ? document.getElementById("login_input").value : null,
        iin: isFieldExist("iin_input") ? document.getElementById("iin_input").value : null,
        password: document.getElementById("pass_input").value
    });

    blockUIStart();
    $.ajax({
        url: 'rest/api/login',
        contentType: 'application/json; charset=UTF-8',
        method: 'POST',
        dataType: 'json',
        data: user,
        beforeSend: function(request) {
            request.setRequestHeader("language", localStorage.language ? localStorage.language : 0);
        },
        error: function (error) {
            console.log("AJAX error in request: " + JSON.stringify(error, null, 2));
            blockUIStop();
            if(error.responseJSON && error.responseJSON.message){
                notifyMessageError(error.responseJSON.message);
            }
        },
        success: function (response) {
            blockUIStop();
            var login_status = response.login_status;
            if (login_status == 'success') {
                localStorage.token = response.auth_token;
                localStorage.uid = response.uid;
                localStorage.sid = response.sid;
                localStorage.personID = response.personID;
                localStorage.personType = response.personType;
                document.getElementById('token').value = response.auth_token;
                document.location.href = 'login' + window.location.search;
            }
        }
    });
}
function doOnLoad() {
    if (document.getElementById('login_input')){
        document.getElementById('login_input').focus();
    } else if (document.getElementById('iin_input')){
        document.getElementById('iin_input').focus();
    }

    let isAdminPage = window.location.pathname.includes("/admin");
    let language = 1;

    if (!isAdminPage) {
        language = localStorage.getItem("language");
        if (!language) {
            $.ajax({
                url: 'rest/api/default_auth_language',
                contentType: 'application/json; charset=UTF-8',
                method: 'GET',
                dataType: 'json',
                success: function(response) {
                    language = response.value || 1;
                    setLanguage(language);
                },
                error: function(error) {
                    console.log("Error fetching default language:", error);
                    setLanguage(1);
                }
            });
        }
    }

    if (localStorage.token)
        $.ajax({
            url: 'rest/api/logout/',
            contentType: 'application/json',
            method: 'POST',
            dataType: 'json',
            headers: {
                "token": localStorage.token
            }
        });
    localStorage.clear();
    sessionStorage.clear();
    setLanguage(language);

    $('input').on('keyup', function(e) {
        if (e.which == 13) {
            onSubmit();
        }
    });

    $.ajax({
        url: 'rest/api/version',
        contentType: 'application/json; charset=UTF-8',
        method: 'GET',
        dataType: 'json',
        error: function (error) {
            console.log(error);
        },
        success: function (response) {
            console.log(response);
            document.getElementById("productName").innerHTML = response.productName;
            document.getElementById("developerLink").innerHTML = '<a href="http://'+response.developerLink+'" target="_blank">'+response.developerName + '</a>';
            document.getElementById("year").innerHTML = response.year;
            document.getElementById("VERSION").innerHTML = response.VERSION;
            document.getElementById("BUILD_NUMBER").innerHTML = response.BUILD_NUMBER;
        }
    });
}

function showInstruction(show_instruction_lang) {
    const show = document.getElementById(show_instruction_lang).value === "true";
    if (show) {
        document.getElementById("show_instruction").style.display = "";
    } else {
        document.getElementById("show_instruction").style.display = "none";
    }
}
function setLanguage(language) {
    var languageSelect = document.getElementById("language");
    if (languageSelect) {
        languageSelect.value = language;
    }
    translate(language);
}

function translate(language) {
    localStorage.language = language;

    if (language == 1) { // 🇷🇺 Орыс тілі
        if (document.getElementById('login_input')){
            document.getElementsByName('login')[0].placeholder = 'Логин';
        }
        if (document.getElementById('iin_input')){
            document.getElementsByName('iin')[0].placeholder = 'ИИН';
        }
        document.getElementsByName('password')[0].placeholder = 'Пароль';
        document.getElementsByName('Submit1')[0].innerHTML = 'Войти';

        if (document.getElementById("show_college_name").value === 'true') {
            document.getElementById("college_name").innerHTML = document.getElementById("college_name_ru").value;
        }

        document.getElementById("registration_of_entrants").innerHTML = "Регистрация абитуриентов";
        document.getElementById("app_instruction").innerHTML = "Инструкция для поступающих";
        document.getElementById("app_instruction").setAttribute("href", "/rest/api/file/" + document.getElementById("uuid_ru").value);
        showInstruction("show_instruction_ru");

    } else if (language == 2) { // 🇰🇿 Қазақ тілі
        if (document.getElementById('login_input')){
            document.getElementsByName('login')[0].placeholder = 'Логин';
        } else if (document.getElementById('iin_input')){
            document.getElementsByName('iin')[0].placeholder = 'ЖСН';
        }
        document.getElementsByName('password')[0].placeholder = 'Құпия сөз';
        document.getElementsByName('Submit1')[0].innerHTML = 'Кіру';

        if (document.getElementById("show_college_name").value === 'true') {
            document.getElementById("college_name").innerHTML = document.getElementById("college_name_kz").value;
        }

        document.getElementById("registration_of_entrants").innerHTML = "Талапкерлерді тіркеу";
        document.getElementById("app_instruction").innerHTML = "Талапкерлерге арналған нұсқаулық";
        document.getElementById("app_instruction").setAttribute("href", "/rest/api/file/" + document.getElementById("uuid_kz").value);
        showInstruction("show_instruction_kz");

    } else { // 🇬🇧 English
        if (document.getElementById('login_input')){
            document.getElementsByName('login')[0].placeholder = 'Login';
        } else if (document.getElementById('iin_input')){
            document.getElementsByName('iin')[0].placeholder = 'IIN';
        }
        document.getElementsByName('password')[0].placeholder = 'Password';
        document.getElementsByName('Submit1')[0].innerHTML = 'Enter';

        document.getElementById("registration_of_entrants").innerHTML = "Registration of entrants";
        document.getElementById("college_name").innerHTML = document.getElementById("college_name_en").value;
        document.getElementById("app_instruction").innerHTML = "Instructions to the applicant";
        document.getElementById("app_instruction").setAttribute("href", "/rest/api/file/" + document.getElementById("uuid_en").value);
        showInstruction("show_instruction_en");
    }
}

function onLanguageSelect() {
    var language = document.getElementById("language").value;
    if($("#forget") != undefined){
        $("#forget").attr("href", "forget.html?language=" + language);
    }
    translate(language);
}
function showPassword() {
    var pass = $('#pass_input');

    if (pass.attr('type') === 'password') {
        pass.attr('type', 'text');
    } else {
        pass.attr('type', 'password');
    }

}
function showConfirmPassword() {
    var pass = $('#confirm-pass');

    if (pass.attr('type') === 'password') {
        pass.attr('type', 'text');
    } else {
        pass.attr('type', 'password');
    }

}


