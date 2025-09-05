package com.example.phonebook.controllers;

import com.example.phonebook.models.Person;
import com.example.phonebook.services.PersonService;
import com.example.phonebook.services.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/persons")
public class PersonController {

    @Autowired
    private PersonService personService;

    @Autowired
    private FileStorageService fileStorageService;

    @GetMapping
    public List<Person> getAllPersons() {
        return personService.getAllPersons();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Person> getPersonById(@PathVariable Long id) {
        Optional<Person> person = personService.getPersonById(id);
        return person.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Person createPerson(@RequestBody Person person) {
        return personService.savePerson(person);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Person> updatePerson(@PathVariable Long id, @RequestBody Person personDetails) {
        Optional<Person> optionalPerson = personService.getPersonById(id);
        if (optionalPerson.isPresent()) {
            Person person = optionalPerson.get();
            person.setSurname(personDetails.getSurname());
            person.setFirstName(personDetails.getFirstName());
            person.setAddress(personDetails.getAddress());
            person.setMobilePhone(personDetails.getMobilePhone());
            person.setLatitude(personDetails.getLatitude());
            person.setLongitude(personDetails.getLongitude());
            return ResponseEntity.ok(personService.savePerson(person));
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePerson(@PathVariable Long id) {
        personService.deletePerson(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/upload-identification")
    public ResponseEntity<?> uploadIdentification(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        try {
            Optional<Person> optionalPerson = personService.getPersonById(id);
            if (optionalPerson.isPresent()) {
                String fileName = fileStorageService.storeFile(file);
                Person person = optionalPerson.get();
                person.setIdentificationPdfPath(fileName);
                personService.savePerson(person);
                return ResponseEntity.ok().body("File uploaded successfully: " + fileName);
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Upload failed: " + e.getMessage());
        }
    }
}
