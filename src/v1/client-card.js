import $ from 'jquery';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../shared/icons.css';
import './legacy.css';
import { getClient, getNotes, updateContact } from '../shared/api.js';
import { iconClass, LAYOUT_V1 } from '../shared/icons.js';
import { formatDateTime, fullName } from '../shared/format.js';

var CLIENT_ID = 1;
var contacts = [];

function buildIcon(name) {
    return $('<i>').addClass(iconClass(name, LAYOUT_V1)).attr('aria-hidden', 'true');
}

function renderClient(client) {
    $('#client-name').text(client.name);
    $('#client-details').empty().append(
        $('<dt>').text('NIP'),
        $('<dd>').text(client.taxId),
        $('<dt>').text('Miasto'),
        $('<dd>').text(client.city),
        $('<dt>').text('Opiekun'),
        $('<dd>').append(buildIcon('user'), document.createTextNode(' ' + client.owner))
    );
}

function visibleContacts() {
    var onlyActive = $('#only-active').is(':checked');

    return contacts.filter(function (contact) {
        return !onlyActive || contact.active;
    });
}

function buildContactRow(contact) {
    var $nameCell = $('<td>').append(
        $('<strong>').text(fullName(contact)),
        $('<br>'),
        $('<small>').text(contact.position)
    );

    if (contact.sharedWith.length > 0) {
        var sharedNames = contact.sharedWith.map(function (item) { return item.clientName; }).join(', ');

        $nameCell.append(
            $('<div class="v1-shared">').append(
                buildIcon('shared'),
                document.createTextNode(' Kontakt także u: ' + sharedNames)
            )
        );
    }

    return $('<tr class="contact-row">')
        .toggleClass('v1-inactive', !contact.active)
        .attr('data-id', contact.id)
        .append(
            $nameCell,
            $('<td>').text(contact.email),
            $('<td>').text(contact.phone),
            $('<td>').append(
                $('<a href="#" class="js-edit-contact">').append(buildIcon('edit'), document.createTextNode(' Edytuj'))
            )
        );
}

function renderContacts() {
    var visible = visibleContacts();

    $('#contacts-body').empty().append(visible.map(buildContactRow));
    $('#contacts-count').text(visible.length);
}

function buildNoteItem(note) {
    return $('<li class="v1-note">').append(
        $('<div class="v1-note-meta">').append(
            buildIcon('note'),
            document.createTextNode(' ' + note.author + ', ' + formatDateTime(note.createdAt))
        ),
        $('<div class="v1-note-content">').text(note.content)
    );
}

function renderNotes(notes) {
    var $list = $('#notes-list').empty();

    if (notes.length === 0) {
        $list.append($('<li class="v1-note">').text('Brak notatek.'));
        return;
    }

    $list.append(notes.map(buildNoteItem));
}

function openContactForm(contactId) {
    var contact = contacts.find(function (item) { return item.id === contactId; });
    var $form = $('#contact-form');

    $form.find('[name=id]').val(contact.id);
    $form.find('[name=position]').val(contact.position);
    $form.find('[name=phone]').val(contact.phone);
    $form.find('[name=active]').prop('checked', contact.active);
    $form.find('[name=marketingConsent]').prop('checked', contact.marketingConsent);
    $('#contact-form-name').text(fullName(contact));
    $('#contact-form-message').text('');
    $form.fadeIn(200);
}

function saveContact(event) {
    event.preventDefault();
    var $form = $(this);
    var contactId = Number($form.find('[name=id]').val());
    var data = {
        position: $form.find('[name=position]').val(),
        phone: $form.find('[name=phone]').val(),
        active: $form.find('[name=active]').prop('checked'),
        marketingConsent: $form.find('[name=marketingConsent]').prop('checked')
    };

    updateContact(contactId, CLIENT_ID, data)
        .then(function (updated) {
            contacts = contacts.map(function (item) { return item.id === updated.id ? updated : item; });
            renderContacts();
            $('#contact-form-message').text('Zapisano.');
        })
        .catch(function (error) {
            $('#contact-form-message').text(error.message);
        });
}

$(function () {
    getClient(CLIENT_ID).then(function (client) {
        renderClient(client);
        contacts = client.contacts;
        renderContacts();
    });

    getNotes(CLIENT_ID).then(renderNotes);

    $('#only-active').on('change', renderContacts);

    $('#contacts-body').on('click', '.js-edit-contact', function (event) {
        event.preventDefault();
        openContactForm($(this).closest('tr').data('id'));
    });

    $('#contact-form').on('submit', saveContact);

    $('.js-cancel-contact').on('click', function () {
        $('#contact-form').fadeOut(200);
    });
});
