package com.example.phonebook.controllers;

import com.example.phonebook.models.Person;
import com.example.phonebook.models.RelatedPerson;
import com.example.phonebook.repositories.RelatedPersonRepository;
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
@RequestMapping("/api/persons/{personId}/related")
public class RelatedPersonController {

    @Autowired
    private RelatedPersonRepository relatedPersonRepository;

    @Autowired
    private PersonService personService;

    @Autowired
    private FileStorageService fileStorageService;

    @GetMapping
    public List<RelatedPerson> getRelatedPersons(@PathVariable Long personId) {
        return relatedPersonRepository.findByPersonId(personId);
    }

    @PostMapping
    public ResponseEntity<RelatedPerson> createRelatedPerson(@PathVariable Long personId,
            @RequestBody RelatedPerson relatedPerson) {
        Optional<Person> optionalPerson = personService.getPersonById(personId);
        if (optionalPerson.isPresent()) {
            relatedPerson.setPerson(optionalPerson.get());
            return ResponseEntity.ok(relatedPersonRepository.save(relatedPerson));
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/{relatedId}")
    public ResponseEntity<RelatedPerson> updateRelatedPerson(@PathVariable Long personId, @PathVariable Long relatedId,
            @RequestBody RelatedPerson relatedPersonDetails) {
        Optional<RelatedPerson> optionalRelatedPerson = relatedPersonRepository.findById(relatedId);
        if (optionalRelatedPerson.isPresent()) {
            RelatedPerson relatedPerson = optionalRelatedPerson.get();
            relatedPerson.setName(relatedPersonDetails.getName());
            relatedPerson.setRelationType(relatedPersonDetails.getRelationType());
            return ResponseEntity.ok(relatedPersonRepository.save(relatedPerson));
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{relatedId}")
    public ResponseEntity<?> deleteRelatedPerson(@PathVariable Long personId, @PathVariable Long relatedId) {
        relatedPersonRepository.deleteById(relatedId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{relatedId}/upload-relation")
    public ResponseEntity<?> uploadRelationDocument(@PathVariable Long personId, @PathVariable Long relatedId,
            @RequestParam("file") MultipartFile file) {
        try {
            Optional<RelatedPerson> optionalRelatedPerson = relatedPersonRepository.findById(relatedId);
            if (optionalRelatedPerson.isPresent()) {
                String fileName = fileStorageService.storeFile(file);
                RelatedPerson relatedPerson = optionalRelatedPerson.get();
                relatedPerson.setRelationPdfPath(fileName);
                relatedPersonRepository.save(relatedPerson);
                return ResponseEntity.ok().body("File uploaded successfully: " + fileName);
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Upload failed: " + e.getMessage());
        }
    }
}
