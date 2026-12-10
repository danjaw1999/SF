import $ from 'jquery';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../shared/icons.css';
import './legacy.css';
import { getClient, getNotes, updateContact } from '../shared/api.js';
import { iconClass, LAYOUT_V1 } from '../shared/icons.js';
import { formatDateTime, fullName } from '../shared/format.js';

var CLIENT_ID = 1;
var contacts = [];

function renderClient(client) {
    $('#client-name').html(client.name);
    $('#client-details').html(
        '<dt>NIP</dt><dd>' + client.taxId + '</dd>'
        + '<dt>Miasto</dt><dd>' + client.city + '</dd>'
        + '<dt>Opiekun</dt><dd><i class="' + iconClass('user', LAYOUT_V1) + '"></i> ' + client.owner + '</dd>'
    );
}

function renderContacts() {
    var $body = $('#contacts-body').empty();

    $.each(contacts, function (index, contact) {
        var shared = '';
        if (contact.sharedWith.length > 0) {
            shared = '<div class="v1-shared"><i class="' + iconClass('shared', LAYOUT_V1) + '"></i> Kontakt także u: '
                + contact.sharedWith.map(function (item) { return item.clientName; }).join(', ')
                + '</div>';
        }

        $body.append(
            '<tr class="contact-row' + (contact.active ? '' : ' v1-inactive') + '" data-id="' + contact.id + '" data-active="' + (contact.active ? 1 : 0) + '">'
            + '<td><strong>' + fullName(contact) + '</strong><br><small>' + contact.position + '</small>' + shared + '</td>'
            + '<td>' + contact.email + '</td>'
            + '<td>' + contact.phone + '</td>'
            + '<td><a href="#" class="js-edit-contact"><i class="' + iconClass('edit', LAYOUT_V1) + '"></i> Edytuj</a></td>'
            + '</tr>'
        );
    });

    $('#contacts-count').text(contacts.length);
}

function applyActiveFilter() {
    var onlyActive = $('#only-active').is(':checked');

    $('.contact-row').each(function () {
        if (onlyActive && $(this).data('active') == 0) {
            $(this).fadeOut(200);
        } else {
            $(this).fadeIn(200);
        }
    });

    $('#contacts-count').text($('.contact-row:visible').length);
}

function renderNotes(notes) {
    var html = '';
    $.each(notes, function (index, note) {
        html += '<li class="v1-note">'
            + '<div class="v1-note-meta"><i class="' + iconClass('note', LAYOUT_V1) + '"></i> '
            + note.author + ', ' + formatDateTime(note.createdAt) + '</div>'
            + '<div class="v1-note-content">' + note.content + '</div>'
            + '</li>';
    });
    $('#notes-list').html(html || '<li class="v1-note">Brak notatek.</li>');
}

function openContactForm(contactId) {
    var contact = contacts.find(function (item) { return item.id === contactId; });
    var $form = $('#contact-form');

    $form.find('[name=id]').val(contact.id);
    $form.find('[name=position]').val(contact.position);
    $form.find('[name=phone]').val(contact.phone);
    $form.find('[name=active]').prop('checked', contact.active);
    $form.find('[name=marketingConsent]').prop('checked', contact.marketingConsent);
    $('#contact-form-name').html(fullName(contact));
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

    $('#only-active').bind('change', applyActiveFilter);

    $('#contacts-body').on('click', '.js-edit-contact', function (event) {
        event.preventDefault();
        openContactForm($(this).closest('tr').data('id'));
    });

    $('#contact-form').on('submit', saveContact);

    $('.js-cancel-contact').on('click', function () {
        $('#contact-form').fadeOut(200);
    });
});
